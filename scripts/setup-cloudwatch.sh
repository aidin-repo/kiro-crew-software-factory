#!/usr/bin/env bash
# Send the factory's telemetry to Amazon CloudWatch (view it in CloudWatch or CloudWatch Omni).
#
#   Kiro Crew --OTLP--> CloudWatch agent on 127.0.0.1:4318 --SigV4--> CloudWatch metrics + X-Ray traces
#   log files ------->  CloudWatch agent ---------------------------> CloudWatch Logs (/kiro-factory/*)
#
# Run in a NORMAL terminal on the gateway host (Amazon Linux 2023, x86_64 or arm64). It asks for
# sudo to install and start the agent. Before running it, attach the AWS managed policy
# CloudWatchAgentServerPolicy to the instance role (docs/07, section 7.10).
#
# Usage: scripts/setup-cloudwatch.sh            # install, configure, start, point Kiro Crew at it
#        scripts/setup-cloudwatch.sh --check    # only report what is in place
#
# No AWS key is written anywhere: the agent signs with the instance role. Kiro Crew sends
# plain http only to the loopback agent. Traces carry no prompt or reply text.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMPLATE="$HERE/templates/observability/cloudwatch-agent.json"
AGENT_DIR=/opt/aws/amazon-cloudwatch-agent
CONFIG="$AGENT_DIR/etc/kiro-factory.json"
MIN_VERSION="1.300070.0"
CHECK_ONLY=0
[[ "${1:-}" == "--check" ]] && CHECK_ONLY=1

pass() { printf '  PASS  %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; FAILED=1; }
FAILED=0

version_ok() {
  # true when $1 >= $2 (dotted numbers)
  [[ "$(printf '%s\n%s\n' "$2" "$1" | sort -V | head -1)" == "$2" ]]
}

installed_version() {
  # rpm prints "package ... is not installed" on stdout when it is missing, so test the exit code.
  if rpm -q amazon-cloudwatch-agent >/dev/null 2>&1; then
    rpm -q --qf '%{VERSION}' amazon-cloudwatch-agent | sed 's/-.*//'
  fi
}

region() {
  cloud-init query region 2>/dev/null || aws configure get region 2>/dev/null || true
}

echo "CloudWatch export for the Kiro Crew Software Factory"
REGION="$(region)"
[[ -n "$REGION" ]] && pass "region $REGION" || fail "region unknown (not an EC2 instance, or cloud-init missing)"
if aws sts get-caller-identity --query Arn --output text >/dev/null 2>&1; then
  pass "AWS identity available (instance role)"
else
  fail "no AWS identity: attach an instance role with CloudWatchAgentServerPolicy"
fi

if [[ "$CHECK_ONLY" == "0" ]]; then
  VERSION="$(installed_version)"
  if [[ -z "$VERSION" ]] || ! version_ok "$VERSION" "$MIN_VERSION"; then
    case "$(uname -m)" in
      aarch64) ARCH=arm64 ;;
      x86_64) ARCH=amd64 ;;
      *) echo "Unsupported architecture $(uname -m)" >&2; exit 1 ;;
    esac
    # The distribution package can be older than the OTLP receiver needs, so take the
    # current release from the agent's official download bucket.
    RPM="$(mktemp -d)/amazon-cloudwatch-agent.rpm"
    echo "==> Downloading the CloudWatch agent ($ARCH)"
    curl -fsSL -o "$RPM" "https://amazoncloudwatch-agent.s3.amazonaws.com/amazon_linux/$ARCH/latest/amazon-cloudwatch-agent.rpm"
    echo "==> Installing it (sudo)"
    sudo dnf install -y "$RPM"
  fi

  echo "==> Writing $CONFIG"
  TMP="$(mktemp)"
  sed -e "s#__HOME__#$HOME#g" -e "s#__USER__#$(id -un)#g" "$TEMPLATE" > "$TMP"
  python3 -c "import json,sys; json.load(open(sys.argv[1]))" "$TMP"
  sudo install -m 0644 "$TMP" "$CONFIG"
  rm -f "$TMP"

  echo "==> Starting the agent with that configuration (sudo)"
  sudo "$AGENT_DIR/bin/amazon-cloudwatch-agent-ctl" -a fetch-config -m ec2 -c "file:$CONFIG" -s

  echo "==> Turning on X-Ray Transaction Search (traces are stored as spans in CloudWatch Logs)"
  if aws xray update-trace-segment-destination --region "$REGION" --destination CloudWatchLogs >/dev/null 2>&1; then
    pass "Transaction Search destination set to CloudWatch Logs"
  else
    echo "  NOTE  could not set it from here (the instance role may not allow it)."
    echo "        Turn it on once in the console: CloudWatch -> Settings -> X-Ray traces -> Transaction Search -> Enable."
  fi

  echo "==> Pointing Kiro Crew at the local agent"
  kirocrew config set telemetry.otlp_endpoint "http://127.0.0.1:4318/v1/metrics"
  kirocrew config set telemetry.traces_enabled true
  kirocrew config set telemetry.traces_otlp_endpoint "http://127.0.0.1:4318/v1/traces"
fi

echo "Checks"
VERSION="$(installed_version)"
if [[ -n "$VERSION" ]] && version_ok "$VERSION" "$MIN_VERSION"; then
  pass "CloudWatch agent $VERSION (OTLP receiver needs $MIN_VERSION or newer)"
else
  fail "CloudWatch agent ${VERSION:-not installed} (needs $MIN_VERSION or newer)"
fi
if systemctl is-active --quiet amazon-cloudwatch-agent 2>/dev/null; then
  pass "agent service is running"
else
  fail "agent service is not running"
fi
CODE="$(curl -s -o /dev/null -m 3 -w '%{http_code}' -X POST -H 'Content-Type: application/json' -d '{}' http://127.0.0.1:4318/v1/traces 2>/dev/null || true)"
if [[ "$CODE" =~ ^(200|400|415)$ ]]; then
  pass "OTLP receiver answers on 127.0.0.1:4318 (HTTP $CODE)"
else
  fail "nothing answers on 127.0.0.1:4318"
fi
for key in telemetry.otlp_endpoint telemetry.traces_otlp_endpoint; do
  value="$(kirocrew config get "$key" 2>/dev/null | tail -1 || true)"
  [[ "$value" == http://127.0.0.1:4318/* ]] && pass "$key = $value" || fail "$key is ${value:-not set} (want http://127.0.0.1:4318/...)"
done
value="$(kirocrew config get telemetry.traces_enabled 2>/dev/null | tail -1 || true)"
[[ "${value,,}" == "true" ]] && pass "telemetry.traces_enabled = true" || fail "telemetry.traces_enabled is ${value:-not set} (want true)"

if [[ "$FAILED" == "0" ]]; then
  cat <<EOF

Ready. Restart the gateway once so metrics export starts (traces follow the setting at once):
  kirocrew restart
Then, after a few agent runs:
  Metrics: CloudWatch -> Query Studio (PromQL), or Metrics
  Traces:  CloudWatch -> Transaction Search, or CloudWatch Omni (same data)
  Logs:    CloudWatch -> Log groups -> /kiro-factory/security-events, /kiro-factory/agent-reports, /kiro-factory/runner
EOF
else
  echo
  echo "Some checks failed; fix them and run: scripts/setup-cloudwatch.sh --check"
  exit 1
fi

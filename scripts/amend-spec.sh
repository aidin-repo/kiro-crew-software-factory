#!/usr/bin/env bash
# Amend an approved delivery spec (add files, a design note, or edit it) and restart the
# implementer on it. Run from your own terminal with gh logged in as the repository owner.
#
#   scripts/amend-spec.sh OWNER/REPO ISSUE --add PATH [--add PATH ...] [--note TEXT] [--edit]
#                         [--no-restart] [--dry-run]
#
# Example: scripts/amend-spec.sh OWNER/REPO 164 --add frontend/src/api/agent.ts \
#            --add frontend/src/api/agent.test.ts --note "agent.ts session recovery must match the new error"
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec python3 "$HERE/amend_spec.py" "$@"

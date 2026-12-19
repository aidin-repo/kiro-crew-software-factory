#!/usr/bin/env bash
# Shared read-only checks. Sourcing this file performs no setup.

require_config_base64() {
  local cli help
  cli="$(command -v kirocrew 2>/dev/null || true)"
  if [[ -z "$cli" ]]; then
    echo "error: kirocrew is not on PATH" >&2
    return 1
  fi
  help="$(kirocrew config set --help 2>&1)" || help=""
  if [[ "$help" != *--value-base64* ]]; then
    echo "error: $cli does not support config set --value-base64; no setup changes made" >&2
    echo "Use a newer Kiro Crew CLI, then re-run this script." >&2
    if [[ -x /Applications/KiroCrew.app/Contents/Resources/backend-dist/kirocrew-backend/bin/kirocrew ]]; then
      echo 'On macOS, put the app CLI first in your terminal:' >&2
      echo '  export PATH="/Applications/KiroCrew.app/Contents/Resources/backend-dist/kirocrew-backend/bin:$PATH"' >&2
      echo '  hash -r' >&2
    fi
    return 1
  fi
}

# Git expands a named helper like osxkeychain to git-credential-osxkeychain.
# Check for the program without invoking it or reading any credentials.
credential_helper_exists() {
  local helper="$1" program exec_path
  if [[ "$helper" == '!'* ]]; then
    # Shell snippets can be arbitrarily complex; only check absolute launchers.
    program="${helper:1}"
    program="${program%% *}"
    [[ "$program" != /* || -x "$program" ]]
  elif [[ "$helper" == /* ]]; then
    program="${helper%% *}"
    [[ -x "$program" ]]
  else
    program="git-credential-${helper%% *}"
    exec_path="$(git --exec-path 2>/dev/null)" || return 1
    [[ -x "$exec_path/$program" ]] || command -v "$program" >/dev/null 2>&1
  fi
}

"""Print the SHA-256 of a specification comment exactly as the delivery gate computes it.

Usage (one plain command, which the unattended shell allows):

    python3 <trusted checkout>/.github/scripts/spec_sha.py OWNER/REPO COMMENT_ID

The gate (kiro_gate.sha256_text) hashes the comment body as the GitHub API returns it.
Hashing a file written from `gh api --jq .body` adds a trailing newline and gives a
different hash, which parks the pull request; this script reads the body itself.
"""

import hashlib
import json
import re
import subprocess
import sys

REPO_PATTERN = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")


def sha256_text(text):
    return hashlib.sha256((text or "").encode("utf-8")).hexdigest()


def comment_body(repository, comment_id, run=subprocess.run):
    out = run(["gh", "api", "repos/{}/issues/comments/{}".format(repository, comment_id)],
              capture_output=True, text=True, check=False)
    if out.returncode != 0:
        raise SystemExit("gh api failed: {}".format((out.stderr or out.stdout).strip()[:300]))
    return json.loads(out.stdout).get("body") or ""


def main(argv=None, run=subprocess.run):
    args = sys.argv[1:] if argv is None else argv
    if len(args) != 2 or not REPO_PATTERN.fullmatch(args[0]) or not args[1].isdigit():
        raise SystemExit("usage: spec_sha.py OWNER/REPO COMMENT_ID")
    print(sha256_text(comment_body(args[0], args[1], run)))


if __name__ == "__main__":
    main()

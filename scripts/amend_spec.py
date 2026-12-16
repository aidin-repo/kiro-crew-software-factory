#!/usr/bin/env python3
"""Amend an approved delivery spec and restart the pipeline, in one command.

When the implementer blocks because a needed file is not in the spec's ``files``
block (or the spec is wrong), the owner used to: edit the ``## Intent`` comment by
hand, recompute its SHA-256, paste the new hash into the PR body, and fix four labels.
This script does those steps, from the owner's own terminal and ``gh`` login:

  1. finds the newest ``## Intent`` comment by the repository owner on the issue
  2. adds paths to its ``files`` block and, optionally, one line to its Design section,
     or opens it in $EDITOR
  3. updates the comment, then hashes the body exactly as the agents do
  4. on the open ``kiro/issue-<n>`` PR: rewrites the ``Spec:`` and ``Spec-SHA256:`` lines
  5. labels: removes kiro-needs-owner / kiro-changes-requested from the issue; on the PR
     removes kiro-needs-owner, kiro-changes-requested and kiro-parked, then adds
     kiro-changes-requested, which starts the implementer on the amended spec

With no open PR yet (the planner held the issue), it amends the spec and tells you to
apply kiro-approved. ``--dry-run`` prints the new spec and the label plan, changing nothing.

Usage:
  scripts/amend-spec.sh OWNER/REPO ISSUE [--add PATH ...] [--note TEXT] [--edit]
                        [--no-restart] [--dry-run]
"""
from __future__ import annotations

import argparse
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile

FILES_RE = re.compile(r"(```files\n)(.*?)(```)", re.S)
PATH_RE = re.compile(r"^[A-Za-z0-9_.@+/-]+/?$")
FORBIDDEN = (".github/", "infrastructure/", ".kiro/", ".claude/")
FORBIDDEN_FILES = ("AGENTS.md", "CLAUDE.md", "CLAUDE.local.md")


# --- pure functions, unit-tested ------------------------------------------------


def spec_hash(body: str) -> str:
    """SHA-256 of a comment body the way the implementer and reviewer compute it: the
    body as GitHub returns it, without one trailing newline."""
    text = body[:-1] if body.endswith("\n") else body
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def check_path(path: str) -> str | None:
    """Why a path may not go into a files block, or None."""
    if not PATH_RE.match(path) or path.startswith("/") or ".." in path.split("/"):
        return f"{path!r} is not a plain repository path"
    if path.startswith(FORBIDDEN) or path.split("/")[-1] in FORBIDDEN_FILES or path.startswith(".env"):
        return f"{path!r} is a path the gate rejects for delivery PRs (.github, infrastructure, agent files, .env)"
    return None


def add_files(body: str, paths: list[str]) -> tuple[str, list[str]]:
    """Body with ``paths`` appended to its files block; returns (body, paths actually added)."""
    m = FILES_RE.search(body)
    if not m:
        raise ValueError("the spec has no ```files block")
    current = [line.strip() for line in m.group(2).splitlines() if line.strip()]
    added = [p for p in dict.fromkeys(paths) if p not in current]
    block = "".join(f"{p}\n" for p in current + added)
    return body[: m.start()] + m.group(1) + block + m.group(3) + body[m.end():], added


def add_note(body: str, note: str) -> str:
    """One Design bullet, placed right before the files block, marked as an owner amendment."""
    m = FILES_RE.search(body)
    if not m:
        raise ValueError("the spec has no ```files block")
    line = f"- Owner amendment: {note.strip()}\n\n"
    return body[: m.start()] + line + body[m.start():]


def replace_spec_lines(pr_body: str, url: str, digest: str) -> str:
    """PR body with its Spec: and Spec-SHA256: lines pointing at the amended spec."""
    out, n1 = re.subn(r"(?m)^Spec: \S+$", f"Spec: {url}", pr_body)
    out, n2 = re.subn(r"(?m)^Spec-SHA256: [0-9a-f]{64}$", f"Spec-SHA256: {digest}", out)
    if not n1 or not n2:
        raise ValueError("the PR body has no 'Spec:' or 'Spec-SHA256:' line")
    return out


def newest_spec(comments: list[dict], owner: str) -> dict | None:
    mine = [c for c in comments
            if (c.get("user") or {}).get("login", "").lower() == owner.lower()
            and (c.get("body") or "").lstrip().startswith("## Intent")]
    return mine[-1] if mine else None


def label_plan(issue_labels: list[str], pr_labels: list[str] | None, restart: bool) -> dict:
    issue_remove = [l for l in ("kiro-needs-owner", "kiro-changes-requested") if l in issue_labels]
    if pr_labels is None:
        return {"issue_remove": issue_remove, "pr_remove": [], "pr_add": [],
                "next": "No open PR yet: apply kiro-approved to the issue to start the implementer."}
    pr_remove = [l for l in ("kiro-needs-owner", "kiro-changes-requested", "kiro-parked", "kiro-ready",
                             "kiro-ready-to-merge") if l in pr_labels]
    return {"issue_remove": issue_remove, "pr_remove": pr_remove,
            "pr_add": ["kiro-changes-requested"] if restart else [],
            "next": "The implementer restarts on the amended spec." if restart
            else "Labels left for you: add kiro-changes-requested to the PR when ready."}


# --- GitHub ---------------------------------------------------------------------


def gh(*args: str, json_out: bool = True):
    out = subprocess.run(["gh", *args], capture_output=True, text=True, check=False)
    if out.returncode != 0:
        sys.exit(f"gh {' '.join(args[:3])} failed: {(out.stderr or out.stdout).strip()[:400]}")
    return json.loads(out.stdout) if json_out and out.stdout.strip() else out.stdout


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("repo")
    ap.add_argument("issue", type=int)
    ap.add_argument("--add", action="append", default=[], metavar="PATH", help="path to add to the files block")
    ap.add_argument("--note", default="", help="one line added to Design, before the files block")
    ap.add_argument("--edit", action="store_true", help="open the spec in $EDITOR after the automatic changes")
    ap.add_argument("--no-restart", action="store_true", help="amend and fix the PR, but do not restart the implementer")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", a.repo):
        sys.exit("repo must be OWNER/NAME")
    for p in a.add:
        why = check_path(p)
        if why:
            sys.exit(why)
    if not (a.add or a.note or a.edit):
        sys.exit("nothing to change: give --add PATH, --note TEXT or --edit")

    me = gh("api", "user")["login"]
    owner = a.repo.split("/")[0]
    if me.lower() != owner.lower():
        sys.exit(f"gh is logged in as {me}, but the spec must be edited by the repository owner {owner}")
    comments = gh("api", f"repos/{a.repo}/issues/{a.issue}/comments?per_page=100")
    spec = newest_spec(comments, owner)
    if not spec:
        sys.exit(f"issue #{a.issue} has no '## Intent' comment by {owner}")
    old = spec["body"]
    new, added = add_files(old, a.add) if a.add else (old, [])
    if a.note:
        new = add_note(new, a.note)
    if a.edit:
        with tempfile.NamedTemporaryFile("w+", suffix=".md", delete=False) as fh:
            fh.write(new)
            path = fh.name
        subprocess.call([os.environ.get("EDITOR", "vi"), path])
        new = open(path, encoding="utf-8").read()
        os.unlink(path)
        if not FILES_RE.search(new):
            sys.exit("the edited spec lost its ```files block; nothing changed")
        bad = [why for p in FILES_RE.search(new).group(2).split() if (why := check_path(p))]
        if bad:
            sys.exit("; ".join(bad))
    if new == old:
        print("The spec already says that. Nothing to change.")
        return 0

    issue = gh("issue", "view", str(a.issue), "--repo", a.repo, "--json", "labels,state")
    prs = gh("pr", "list", "--repo", a.repo, "--state", "open", "--head", f"kiro/issue-{a.issue}",
             "--json", "number,body,labels,url")
    pr = prs[0] if prs else None
    plan = label_plan([l["name"] for l in issue["labels"]], [l["name"] for l in pr["labels"]] if pr else None,
                      not a.no_restart)

    print(f"Spec: {spec['html_url']}")
    print("".join(difflib.unified_diff(old.splitlines(True), new.splitlines(True), "spec (now)", "spec (amended)")))
    print(f"Files added: {', '.join(added) or 'none'}")
    print(f"PR: {pr['url'] if pr else 'none open'}")
    print(f"Issue labels to remove: {plan['issue_remove'] or 'none'}")
    if pr:
        print(f"PR labels to remove: {plan['pr_remove'] or 'none'}; to add: {plan['pr_add'] or 'none'}")
    if a.dry_run:
        print("Dry run: nothing changed.")
        return 0

    with tempfile.NamedTemporaryFile("w", suffix=".md", delete=False) as fh:
        fh.write(new)
        body_file = fh.name
    try:
        gh("api", "-X", "PATCH", f"repos/{a.repo}/issues/comments/{spec['id']}", "-F", f"body=@{body_file}")
    finally:
        os.unlink(body_file)
    stored = gh("api", f"repos/{a.repo}/issues/comments/{spec['id']}")["body"]
    digest = spec_hash(stored)
    print(f"Spec updated. Spec-SHA256: {digest}")

    for label in plan["issue_remove"]:
        gh("issue", "edit", str(a.issue), "--repo", a.repo, "--remove-label", label, json_out=False)
    if pr:
        new_body = replace_spec_lines(pr["body"], spec["html_url"], digest)
        with tempfile.NamedTemporaryFile("w", suffix=".md", delete=False) as fh:
            fh.write(new_body)
            pr_file = fh.name
        try:
            gh("pr", "edit", str(pr["number"]), "--repo", a.repo, "--body-file", pr_file, json_out=False)
        finally:
            os.unlink(pr_file)
        for label in plan["pr_remove"]:
            gh("pr", "edit", str(pr["number"]), "--repo", a.repo, "--remove-label", label, json_out=False)
        for label in plan["pr_add"]:
            gh("pr", "edit", str(pr["number"]), "--repo", a.repo, "--add-label", label, json_out=False)
        print(f"PR #{pr['number']} now points at the amended spec.")
    print(plan["next"])
    return 0


if __name__ == "__main__":
    sys.exit(main())

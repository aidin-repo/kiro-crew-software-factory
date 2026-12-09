"""Deterministic check for a learner pull request. No model, no agent.

Runs as the `learn-check` job on every pull request whose head is kiro/learn-<date>.
It reads the PR through the GitHub API with the job's read-only GITHUB_TOKEN and
fails (exit 1) unless all of these hold:

  1. ORIGIN  the PR is from this repository, opened by the owner, on kiro/learn-*
  2. FILES   it changes exactly one file, .github/kiro-lessons.md, as a plain file
  3. FORMAT  every entry is `## L-NNN Title` with Applies to, Rule and Evidence lines,
             known roles, unique ids, at most MAX_LESSONS entries, under MAX_LESSONS_BYTES
  4. TEXT    nothing GitHub hides (HTML comments, invisible characters), no credential-
             shaped strings, links only to this repository on github.com
  5. HUMAN   no added, edited or removed lesson mentions a human check (kiro-needs-owner,
             merging, force-pushing); the owner edits those by hand

It never checks out or runs pull-request code. Make it a required check on the
default branch so a learner PR that breaks a rule cannot be merged by accident.
"""

import base64
import importlib.util
import json
import os
from pathlib import Path
import re
import sys


def _load(name):
    path = Path(__file__).with_name("{}.py".format(name))
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(module)
    return module


dispatch = _load("dispatch_kiro_event")
gate = _load("kiro_gate")

LEARN_EVENTS = frozenset({"opened", "synchronize", "reopened", "edited"})
CREDENTIAL_PATTERN = re.compile(
    r"kc_wh[ks]_|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----"
)
URL_PATTERN = re.compile(r"https?://[^\s)>\]`'\"]+")
# A lesson that mentions one of these touches a decision the owner keeps for themselves.
PROTECTED_TERMS = (
    "kiro-needs-owner",
    "kiro-approved-to-merge",
    "KIRO_APPROVER_MERGE",
    "gh pr merge",
    "force-push",
    "--force",
    "--no-verify",
)


# --- pure functions, unit-tested ---------------------------------------------------


def entry_text(entry):
    """All of an entry's words, for comparing and for the protected-term scan."""
    keys = ("title", "applies", "rule", "why", "evidence", "watch", "added", "review_by")
    return "\n".join("{}={}".format(key, entry.get(key, "")) for key in keys)


def mentions_protected(text):
    lowered = text.lower()
    return [term for term in PROTECTED_TERMS if term.lower() in lowered]


def protected_changes(base_text, head_text):
    """Ids of lessons that were added, edited or removed AND mention a protected term."""
    base_entries, _ = dispatch.parse_lessons(base_text or "")
    head_entries, _ = dispatch.parse_lessons(head_text or "")
    base = {entry["id"]: entry_text(entry) for entry in base_entries}
    head = {entry["id"]: entry_text(entry) for entry in head_entries}
    touched = []
    for lesson_id in sorted(set(base) | set(head)):
        before, after = base.get(lesson_id), head.get(lesson_id)
        if before == after:
            continue
        if mentions_protected(before or "") or mentions_protected(after or ""):
            touched.append(lesson_id)
    return touched


def text_problems(text, repository):
    problems = []
    if len(text.encode("utf-8")) > dispatch.MAX_LESSONS_BYTES:
        problems.append("TEXT: the file is larger than {} bytes".format(dispatch.MAX_LESSONS_BYTES))
    try:
        if dispatch.visible_text(text) != text:
            problems.append("TEXT: the file holds HTML comments or invisible characters")
    except dispatch.DispatchError as error:
        problems.append("TEXT: {}".format(error))
    if CREDENTIAL_PATTERN.search(text):
        problems.append("TEXT: the file holds a credential-shaped string")
    allowed = "https://github.com/{}/".format(repository).lower()
    for url in URL_PATTERN.findall(text):
        if not url.lower().startswith(allowed):
            problems.append("TEXT: link outside this repository: {}".format(url[:120]))
    return problems


def decide(facts):
    """Turn gathered facts into (passed, [problem lines]). Pure, so it is unit-testable."""
    problems = []
    if not (facts["head_ref"] or "").startswith(dispatch.LEARN_BRANCH_PREFIX):
        problems.append("ORIGIN: head branch {!r} is not {}<date>".format(facts["head_ref"], dispatch.LEARN_BRANCH_PREFIX))
    if (facts["head_repo"] or "").lower() != facts["repository"].lower():
        problems.append("ORIGIN: the pull request comes from another repository")
    if not dispatch.same_login(facts["author"], facts["owner"]):
        problems.append("ORIGIN: the pull request was not opened by the repository owner")

    files = facts["files"]
    names = [name for name, _status in files]
    if names != [dispatch.LESSONS_PATH]:
        problems.append("FILES: the pull request must change only {}; it changes: {}".format(
            dispatch.LESSONS_PATH, ", ".join(names) or "nothing"))
    elif files[0][1] not in {"added", "modified"}:
        problems.append("FILES: {} was {}, not added or modified".format(dispatch.LESSONS_PATH, files[0][1]))
    if facts["head_type"] != "file":
        problems.append("FILES: {} at the head is a {}, not a plain file".format(dispatch.LESSONS_PATH, facts["head_type"]))

    head_text = facts["head_text"] or ""
    problems += text_problems(head_text, facts["repository"])
    _entries, errors = dispatch.parse_lessons(head_text)
    problems += ["FORMAT: {}".format(error) for error in errors]
    for lesson_id in protected_changes(facts["base_text"], head_text):
        problems.append(
            "HUMAN: {} mentions a human check (merging, kiro-needs-owner, force-push); "
            "the owner changes such lessons by hand, not through the learner".format(lesson_id)
        )
    return not problems, problems


# --- GitHub API ---------------------------------------------------------------------


def file_at(github, path, ref):
    """(type, text) of path at ref, or (None, None) when it does not exist there."""
    try:
        item = github.request("GET", "/contents/{}?ref={}".format(path, ref))
    except gate.GateError as error:
        if "HTTP 404" in str(error):
            return None, None
        raise
    if not isinstance(item, dict):
        return "directory", None
    if item.get("type") != "file":
        return item.get("type"), None
    raw = base64.b64decode(item.get("content") or "")
    return "file", raw.decode("utf-8", errors="replace")


def gather_facts(github, event, owner, repository):
    pull_request = event["pull_request"]
    number = pull_request["number"]
    files = [(item["filename"], item.get("status")) for item in github.paginated("/pulls/{}/files".format(number))]
    head_type, head_text = file_at(github, dispatch.LESSONS_PATH, pull_request["head"]["sha"])
    _base_type, base_text = file_at(github, dispatch.LESSONS_PATH, pull_request["base"]["sha"])
    return {
        "repository": repository,
        "owner": owner,
        "author": dispatch.login_of(pull_request.get("user")),
        "head_ref": (pull_request.get("head") or {}).get("ref"),
        "head_repo": ((pull_request.get("head") or {}).get("repo") or {}).get("full_name"),
        "files": files,
        "head_type": head_type,
        "head_text": head_text,
        "base_text": base_text,
    }


def main():
    environment = os.environ
    try:
        with open(dispatch.require_string(environment, "GITHUB_EVENT_PATH"), encoding="utf-8") as source:
            event = json.load(source)
        repository = dispatch.require_string(environment, "GITHUB_REPOSITORY")
        if dispatch.require_string(environment, "GITHUB_EVENT_NAME") != "pull_request":
            raise dispatch.DispatchError("learn-check runs only on pull_request events")
        if event.get("action") not in LEARN_EVENTS or not isinstance(event.get("pull_request"), dict):
            raise dispatch.DispatchError("unexpected pull_request event for learn-check")
        if (event.get("repository") or {}).get("full_name") != repository:
            raise dispatch.DispatchError("event repository does not match GITHUB_REPOSITORY")
        owner = dispatch.repository_owner(event, environment)
        github = gate.GitHub(
            dispatch.require_string(environment, "GITHUB_TOKEN"), repository, environment.get("GITHUB_API_URL")
        )
        facts = gather_facts(github, event, owner, repository)
    except (dispatch.DispatchError, gate.GateError, OSError, json.JSONDecodeError, KeyError) as error:
        raise SystemExit("Learn check could not decide: {}".format(error)) from error
    passed, problems = decide(facts)
    print("Learn check for PR {}: {}".format(event["pull_request"]["number"], "PASS" if passed else "FAIL"))
    for problem in problems:
        print("  " + problem)
    if not passed:
        sys.exit(1)


if __name__ == "__main__":
    main()

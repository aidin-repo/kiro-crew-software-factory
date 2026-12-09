import importlib.util
from pathlib import Path


SCRIPT_PATH = Path(__file__).parents[1] / "kiro_learn_check.py"
SPEC = importlib.util.spec_from_file_location("kiro_learn_check", SCRIPT_PATH)
check = importlib.util.module_from_spec(SPEC)
assert SPEC.loader is not None
SPEC.loader.exec_module(check)

REPOSITORY = "example-owner/example-repo"
OWNER = "example-owner"
PATH = ".github/kiro-lessons.md"

BASE = """# Kiro lessons

## L-001 Check what already exists
Applies to: planner
Rule: Search the code before planning "add X".
Evidence: #102, #109
"""

HEAD = BASE + """
## L-002 Test empty input
Applies to: implementer
Rule: Every new helper gets a test for empty input.
Why: The reviewer asked for it on https://github.com/example-owner/example-repo/pull/120 and #125.
Evidence: #120, #125
"""


def facts(**overrides):
    base = {
        "repository": REPOSITORY,
        "owner": OWNER,
        "author": OWNER,
        "head_ref": "kiro/learn-2026-12-11",
        "head_repo": REPOSITORY,
        "files": [(PATH, "modified")],
        "head_type": "file",
        "head_text": HEAD,
        "base_text": BASE,
    }
    base.update(overrides)
    return base


def test_a_clean_learner_pr_passes():
    passed, problems = check.decide(facts())
    assert passed, problems


def test_a_first_lessons_file_may_be_added():
    passed, problems = check.decide(facts(files=[(PATH, "added")], base_text=None))
    assert passed, problems


def test_origin_must_be_the_owner_on_a_learn_branch_in_this_repo():
    for override, needle in [
        ({"head_ref": "kiro/issue-42"}, "is not kiro/learn-"),
        ({"head_repo": "fork/example-repo"}, "another repository"),
        ({"author": "collaborator"}, "not opened by the repository owner"),
    ]:
        passed, problems = check.decide(facts(**override))
        assert not passed and any(needle in p for p in problems), (override, problems)


def test_only_the_lessons_file_may_change():
    passed, problems = check.decide(facts(files=[(PATH, "modified"), ("src/app.ts", "modified")]))
    assert not passed and any("must change only" in p for p in problems)
    passed, problems = check.decide(facts(files=[]))
    assert not passed and any("nothing" in p for p in problems)
    passed, problems = check.decide(facts(files=[(PATH, "removed")], head_type=None, head_text=None))
    assert not passed and any("was removed" in p for p in problems)


def test_the_lessons_file_must_be_a_plain_file():
    passed, problems = check.decide(facts(head_type="symlink", head_text=None))
    assert not passed and any("not a plain file" in p for p in problems)


def test_format_errors_fail_the_check():
    broken = BASE + "\n## L-002 No rule\nApplies to: wizard\nEvidence: #1\n"
    passed, problems = check.decide(facts(head_text=broken))
    assert not passed
    assert any("FORMAT: L-002 has no rule line" in p for p in problems)
    assert any("unknown role(s): wizard" in p for p in problems)


def test_hidden_text_credentials_and_outside_links_fail_the_check():
    for text, needle in [
        (HEAD + "<!-- hidden -->\n", "HTML comments or invisible characters"),
        (HEAD + "\u200b\n", "HTML comments or invisible characters"),
        (HEAD + "token kc_whk_abc\n", "credential-shaped"),
        (HEAD + "See https://evil.example/payload\n", "link outside this repository"),
        (HEAD + "See https://github.com/other/repo/pull/1\n", "link outside this repository"),
    ]:
        passed, problems = check.decide(facts(head_text=text))
        assert not passed and any(needle in p for p in problems), (text[-40:], problems)


def test_an_oversized_file_fails_the_check():
    passed, problems = check.decide(facts(head_text=HEAD + "x" * 17_000))
    assert not passed and any("larger than" in p for p in problems)


def test_lessons_about_human_checks_cannot_change_through_the_learner():
    protected = BASE + "\n## L-002 Holds\nApplies to: planner\nRule: Label kiro-needs-owner for auth changes.\nEvidence: #1\n"
    # Adding one fails.
    passed, problems = check.decide(facts(head_text=protected))
    assert not passed and any("HUMAN: L-002" in p for p in problems)
    # Removing or editing one that the owner wrote fails too.
    passed, problems = check.decide(facts(base_text=protected, head_text=BASE))
    assert not passed and any("HUMAN: L-002" in p for p in problems)
    edited = protected.replace("auth changes", "nothing")
    passed, problems = check.decide(facts(base_text=protected, head_text=edited))
    assert not passed and any("HUMAN: L-002" in p for p in problems)
    # Leaving it untouched while changing another lesson is fine.
    other = protected + "\n## L-003 Short bodies\nApplies to: all\nRule: Keep summaries short.\nEvidence: #2\n"
    passed, problems = check.decide(facts(base_text=protected, head_text=other))
    assert passed, problems


def test_protected_terms_cover_merging_and_force_push():
    assert check.mentions_protected("run gh pr merge when green")
    assert check.mentions_protected("set KIRO_APPROVER_MERGE to true")
    assert check.mentions_protected("you may force-push")
    assert check.mentions_protected("commit with --no-verify")
    assert not check.mentions_protected("write tests first")

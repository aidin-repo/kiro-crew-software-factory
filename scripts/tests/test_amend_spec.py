"""Unit tests for scripts/amend_spec.py. No network."""
import hashlib
import importlib.util
from pathlib import Path

import pytest

SPEC = importlib.util.spec_from_file_location("amend_spec", Path(__file__).parents[1] / "amend_spec.py")
amend = importlib.util.module_from_spec(SPEC)
assert SPEC.loader is not None
SPEC.loader.exec_module(amend)

BODY = """## Intent
Fix things.

## Design
- `agent/main.py`: limits.

```files
agent/main.py
frontend/src/components/ChatInterface.tsx
```

## Tasks
- [ ] 1. Do it."""


def test_add_files_appends_new_paths_once():
    new, added = amend.add_files(BODY, ["frontend/src/api/agent.ts", "agent/main.py", "frontend/src/api/agent.ts"])
    assert added == ["frontend/src/api/agent.ts"]
    assert "```files\nagent/main.py\nfrontend/src/components/ChatInterface.tsx\nfrontend/src/api/agent.ts\n```" in new
    assert new.endswith("## Tasks\n- [ ] 1. Do it.")


def test_add_note_sits_before_the_files_block():
    new = amend.add_note(BODY, "agent.ts must match the new error")
    assert "- Owner amendment: agent.ts must match the new error\n\n```files\n" in new


def test_spec_without_files_block_is_refused():
    with pytest.raises(ValueError):
        amend.add_files("## Intent\nno block", ["a.ts"])


def test_spec_hash_matches_the_agents_convention():
    assert amend.spec_hash(BODY) == hashlib.sha256(BODY.encode()).hexdigest()
    assert amend.spec_hash(BODY + "\n") == hashlib.sha256((BODY + "\n").encode()).hexdigest()  # as the gate


def test_replace_spec_lines():
    pr = "Closes #164\nSpec: https://x/old\nSpec-SHA256: " + "a" * 64 + "\n\nSummary"
    out = amend.replace_spec_lines(pr, "https://x/new", "b" * 64)
    assert "Spec: https://x/new\nSpec-SHA256: " + "b" * 64 in out and out.endswith("Summary")
    with pytest.raises(ValueError):
        amend.replace_spec_lines("no lines here", "u", "b" * 64)


@pytest.mark.parametrize("path", [".github/workflows/ci.yml", "infrastructure/x.yaml", "AGENTS.md",
                                  "docs/CLAUDE.md", ".kiro/steering/a.md", ".env", "../etc/passwd", "/abs/path", "a b.ts"])
def test_check_path_refuses_gate_rejected_and_odd_paths(path):
    assert amend.check_path(path)


def test_check_path_accepts_normal_paths():
    assert amend.check_path("frontend/src/api/agent.test.ts") is None
    assert amend.check_path("agent/tests/") is None


def test_newest_spec_takes_the_owners_last_intent_comment():
    comments = [
        {"id": 1, "user": {"login": "aidin-repo"}, "body": "## Intent\nfirst"},
        {"id": 2, "user": {"login": "someone"}, "body": "## Intent\nnot the owner"},
        {"id": 3, "user": {"login": "aidin-repo"}, "body": "plain comment"},
        {"id": 4, "user": {"login": "Aidin-Repo"}, "body": "## Intent\nsecond"},
    ]
    assert amend.newest_spec(comments, "aidin-repo")["id"] == 4
    assert amend.newest_spec(comments[1:3], "aidin-repo") is None


def test_label_plan():
    p = amend.label_plan(["kiro-approved", "kiro-changes-requested"], ["kiro-needs-owner", "kiro-changes-requested"], True)
    assert p["issue_remove"] == ["kiro-changes-requested"]
    assert p["pr_remove"] == ["kiro-needs-owner", "kiro-changes-requested"] and p["pr_add"] == ["kiro-changes-requested"]
    held = amend.label_plan(["kiro-needs-owner"], None, True)
    assert held["issue_remove"] == ["kiro-needs-owner"] and "kiro-approved" in held["next"]
    assert amend.label_plan([], ["kiro-parked"], False)["pr_add"] == []

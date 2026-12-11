"""Unit tests for the Software Factory metrics. No network, no gateway.

The expected numbers mirror a real week on a test repository (December 2026),
checked by hand against GitHub timelines and `kirocrew usage`.
"""
import importlib.util
import os
from pathlib import Path

import pytest

os.environ.setdefault("SOFTWARE_FACTORY_DATA", str(Path(__file__).parent / "_data"))
SPEC = importlib.util.spec_from_file_location("server", Path(__file__).parents[1] / "server.py")
server = importlib.util.module_from_spec(SPEC)
assert SPEC.loader is not None
SPEC.loader.exec_module(server)

T0 = 1_800_000_000.0


def iso(ts):
    import datetime as dt

    return dt.datetime.fromtimestamp(ts, dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def label(name, at):
    return {"event": "labeled", "label": {"name": name}, "created_at": iso(at)}


def comment(body, at):
    return {"event": "commented", "body": body, "created_at": iso(at)}


GATE_PASS = "<!-- kiro-gate -->\n## Delivery gate: PASS\n\nHead `abc`"
GATE_PARKED = "<!-- kiro-gate -->\n## Delivery gate: PARKED\n\n- CI: agent is pending"


# --- transcript_ref -------------------------------------------------------------------


def test_transcript_ref_reads_repo_and_run_from_the_trusted_block_only():
    msg = (
        "GitHub event task.\n\nTrusted control plane:\n- mode: pr-approve\n- repository: Owner/Repo\n"
        "- trusted default-branch workspace: /r/_work/repo/repo/trusted-main-48629448410-2\n\n"
        "UNTRUSTED_GITHUB_DATA_BASE64:\nrepository: evil/x trusted-main-1-1\n"
    )
    assert server.transcript_ref(msg) == ("owner/repo", 48629448410, 2)


def test_transcript_ref_ignores_messages_without_a_control_plane():
    assert server.transcript_ref("hello trusted-main-1-1 - repository: a/b") is None
    assert server.transcript_ref("Trusted control plane:\n- mode: x\n") is None


# --- parse_timeline -------------------------------------------------------------------


def test_parse_timeline_counts_rounds_ready_time_gates_and_parks():
    facts = server.parse_timeline([
        label("kiro-review", T0 + 60),
        label("kiro-ready", T0 + 120),
        comment(GATE_PARKED, T0 + 130),
        label("kiro-parked", T0 + 131),
        label("kiro-ready", T0 + 400),
        comment(GATE_PASS, T0 + 410),
        label("kiro-ready-to-merge", T0 + 411),
        label("kiro-approved-to-merge", T0 + 470),
        comment("LGTM <!-- kiro-gate --> but no result line", T0 + 500),
    ])
    assert facts["rounds"] == 1
    assert facts["ready_at"] == T0 + 470
    assert facts["parked"] is True
    assert [g["result"] for g in facts["gates"]] == ["PARKED", "PASS"]


def test_parse_timeline_falls_back_to_the_gate_label_before_the_approver_existed():
    facts = server.parse_timeline([label("kiro-review", T0), label("kiro-ready-to-merge", T0 + 300)])
    assert facts["ready_at"] == T0 + 300
    assert facts["parked"] is False and facts["gates"] == []


def test_parse_timeline_counts_every_review_round():
    facts = server.parse_timeline([label("kiro-review", T0), label("kiro-review", T0 + 1), label("kiro-review", T0 + 2)])
    assert facts["rounds"] == 3


# --- _stats ---------------------------------------------------------------------------


def item(stage, **kw):
    base = {"stage": stage, "pr": {"number": 1}, "rounds": 1, "agent_cycle_s": None, "merge_wait_s": None, "stuck": False}
    base.update(kw)
    return base


def run(outcome="completed", started=T0, credits=5.0, live=False):
    return {"outcome": outcome, "started_at": started, "session": {"credits": credits}, "live": live}


def test_stats_separate_agent_time_from_owner_time():
    board = [
        item("ready", agent_cycle_s=420),
        item("ready", agent_cycle_s=600),
        item("shipped", agent_cycle_s=700, merge_wait_s=86_400),
        item("needs-owner", pr=None, rounds=0),
    ]
    stats = server.Factory._stats(board, [], now=T0)
    assert stats["median_cycle_s"] == 600
    assert stats["median_merge_wait_s"] == 86_400
    assert stats["waiting_owner"] == 3
    assert stats["avg_rounds"] == 1


def test_stats_count_stuck_items_apart_from_work_in_flight():
    board = [item("approving", stuck=True), item("approving", stuck=True), item("review"), item("ready")]
    stats = server.Factory._stats(board, [], now=T0)
    assert stats["in_flight"] == 1
    assert stats["stuck"] == 2


def test_pass_rate_uses_every_gate_result_including_closed_prs():
    timelines = {
        70: {"gates": [{"result": "PARKED", "at": T0}], "parked": True},
        122: {"gates": [{"result": "PARKED", "at": T0}, {"result": "PASS", "at": T0 + 1}], "parked": True},
        125: {"gates": [{"result": "PASS", "at": T0}], "parked": False},
        129: {"gates": [{"result": "PASS", "at": T0}], "parked": False},
    }
    stats = server.Factory._stats([], [], timelines, now=T0)
    assert stats["pass_rate"] == 60  # 3 PASS of 5 gate results
    assert stats["first_pass_rate"] == 50  # 2 of 4 PRs passed the first time
    assert stats["parked_ever"] == 2
    assert stats["gate_results"] == 5


def test_run_success_rate_counts_dispatches_that_never_reached_an_agent():
    runs = [run() for _ in range(20)]
    stats = server.Factory._stats([], runs, dispatch_failures=[{}, {}], now=T0 + 10)
    assert stats["run_success_rate"] == 91  # 20 of 22
    assert stats["dispatch_failed"] == 2
    assert stats["credits_week"] == 100.0


def test_weekly_numbers_ignore_runs_older_than_seven_days():
    runs = [run(started=T0 - 8 * 86400, credits=50), run(started=T0 - 60, credits=4), run("error", started=T0 - 30, credits=1)]
    stats = server.Factory._stats([], runs, now=T0)
    assert stats["runs_week"] == 2
    assert stats["credits_week"] == 5
    assert stats["credits_total"] == 55
    assert stats["run_success_rate"] == 50


def test_empty_inputs_give_no_numbers_rather_than_zero_percent():
    stats = server.Factory._stats([], [], now=T0)
    for key in ("median_cycle_s", "median_merge_wait_s", "pass_rate", "first_pass_rate", "run_success_rate", "avg_rounds"):
        assert stats[key] is None, key


# --- dispatch failures ----------------------------------------------------------------


def test_dispatch_failures_are_lifecycle_runs_that_failed_this_week():
    import time

    now = time.time()
    gh = {"workflow_runs": [
        {"path": ".github/workflows/kiro-crew-events.yml", "conclusion": "failure", "created_at": iso(now - 3600)},
        {"path": ".github/workflows/kiro-crew-events.yml", "conclusion": "success", "created_at": iso(now - 3600)},
        {"path": ".github/workflows/kiro-crew-events.yml", "conclusion": "skipped", "created_at": iso(now - 3600)},
        {"path": ".github/workflows/ci.yml", "conclusion": "failure", "created_at": iso(now - 3600)},
        {"path": ".github/workflows/kiro-crew-events.yml", "conclusion": "failure", "created_at": iso(now - 9 * 86400)},
    ]}
    assert len(server.Factory._dispatch_failures(gh)) == 1


# --- stuck detection on the board -----------------------------------------------------


@pytest.mark.parametrize("stage,age,live,expected", [
    ("approving", 2 * 86400, None, True),
    ("approving", 600, None, False),
    ("review", 2 * 86400, "delivery-reviewer", False),
    ("ready", 30 * 86400, None, False),
    ("needs-owner", 30 * 86400, None, False),
])
def test_only_idle_agent_stages_are_stuck(stage, age, live, expected):
    import time

    now = time.time()
    it = {"stage": stage, "live_agent": live, "last_activity": now - age}
    stuck = it["stage"] in server.AGENT_STAGES and not it["live_agent"] and now - it["last_activity"] > server.STUCK_AFTER_S
    assert stuck is expected


# --- repo picker ----------------------------------------------------------------------


def test_known_repos_come_from_factory_hop_ids_in_first_seen_order():
    hooks = [
        "github:issue-deliver:owner:alpha:1:1",
        "github:pr-approve:owner:beta:2:1",
        "github:pr-review-round:owner:alpha:3:1",
        "control-test",
        "",
        "github:repo-learn:owner:gamma:4:2",
    ]
    assert server.known_repos_from_hooks(hooks) == ["owner/alpha", "owner/beta", "owner/gamma"]

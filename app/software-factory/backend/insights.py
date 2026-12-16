"""What the Evals tab builds on top of single evals. Pure functions, unit-tested in
``tests/test_insights.py``; the few side effects (GitHub writes, the OTLP post) take
their runner as an argument so tests never touch the network.

* ``patterns``     findings and script checks that repeat across PRs (option 4)
* ``trends``       score per PR over time, test-set runs, pass rate per agent (option 2)
* ``compare``      two evals of one PR side by side: where the judges agree (option 5)
* ``lesson_*``     a finding turned into a lesson PR (new, or an edit of a similar one), a
                   retire PR, and the lessons overview (count, age, overdue, seen again)
* ``pr_comment``   the eval as a PR comment, numbers and findings only (option 8)
* ``otlp_metrics`` the eval as OTLP metrics for the CloudWatch agent (option 7)
* ``merged_to_eval`` which merged delivery PRs auto-eval should queue (option 3)
"""
from __future__ import annotations

import base64
import json
import re
import time
import urllib.request
from typing import Any, Callable

# ---------------------------------------------------------------------------
# Patterns and trends
# ---------------------------------------------------------------------------


def latest_done(evals: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """The newest finished eval of each (repo, PR)."""
    best: dict[tuple[str, int], dict[str, Any]] = {}
    for ev in evals:
        if ev.get("state") != "done" or not ev.get("report"):
            continue
        key = (ev.get("repo") or "", int(ev.get("pr") or 0))
        if key not in best or (ev.get("finished_at") or 0) > (best[key].get("finished_at") or 0):
            best[key] = ev
    return list(best.values())


def _norm_agent(name: str) -> str:
    return (name or "pipeline").replace("delivery-", "").strip().lower() or "pipeline"


def patterns(evals: list[dict[str, Any]], min_prs: int = 2) -> dict[str, Any]:
    """Problems seen on at least ``min_prs`` PRs, most widespread first."""
    latest = latest_done(evals)
    findings: dict[tuple[str, str, str], dict[str, Any]] = {}
    checks: dict[str, dict[str, Any]] = {}
    for ev in latest:
        pr = ev.get("pr")
        for f in ev["report"].get("findings") or []:
            fix = f.get("fix") or {}
            key = (_norm_agent(f.get("agent", "")), fix.get("type") or "", fix.get("target") or "")
            g = findings.setdefault(key, {"agent": key[0], "fix_type": key[1], "target": key[2], "prs": [],
                                          "high": 0, "medium": 0, "low": 0, "examples": []})
            if pr not in g["prs"]:
                g["prs"].append(pr)
            g[f.get("severity") if f.get("severity") in ("high", "medium", "low") else "low"] += 1
            if len(g["examples"]) < 3:
                g["examples"].append({"pr": pr, "eval": ev.get("id"), "what": f.get("what", "")[:240]})
        for c in ev.get("checks") or []:
            if c.get("level") == "info":
                continue
            g = checks.setdefault(c["check"], {"check": c["check"], "prs": [], "count": 0, "agents": []})
            if pr not in g["prs"]:
                g["prs"].append(pr)
            g["count"] += int(c.get("count") or 1)
            agent = _norm_agent(c.get("agent", ""))
            if agent not in g["agents"]:
                g["agents"].append(agent)
    weight = {"high": 3, "medium": 2, "low": 1}
    rows = [g for g in findings.values() if len(g["prs"]) >= min_prs]
    rows.sort(key=lambda g: (len(g["prs"]), sum(g[s] * w for s, w in weight.items())), reverse=True)
    crows = [g for g in checks.values() if len(g["prs"]) >= min_prs]
    crows.sort(key=lambda g: (len(g["prs"]), g["count"]), reverse=True)
    return {"evaluated_prs": len(latest), "findings": rows[:20], "checks": crows[:20]}


def agent_pass_rates(report: dict[str, Any]) -> dict[str, float]:
    """Share of an agent's scored checks that passed (n/a left out)."""
    tally: dict[str, list[int]] = {}
    for s in report.get("scores") or []:
        if s.get("result") not in ("pass", "warn", "fail"):
            continue
        t = tally.setdefault(_norm_agent(s.get("agent", "")), [0, 0])
        t[1] += 1
        if s["result"] == "pass":
            t[0] += 1
    return {a: round(p / n, 3) for a, (p, n) in tally.items() if n}


def trends(evals: list[dict[str, Any]], suite: list[int]) -> dict[str, Any]:
    """Score history per PR, every test-set run, and agent pass rates over time."""
    done = sorted((e for e in evals if e.get("state") == "done" and e.get("report")),
                  key=lambda e: e.get("finished_at") or 0)
    per_pr: dict[int, list[dict[str, Any]]] = {}
    for e in done:
        per_pr.setdefault(int(e["pr"]), []).append({
            "eval": e["id"], "at": e.get("finished_at"), "model": e.get("model"),
            "score": (e["report"].get("overall") or {}).get("score"), "source": e.get("source"),
        })
    groups: dict[str, dict[str, Any]] = {}
    for e in evals:
        g = e.get("group") or ""
        if not g.startswith("suite-"):
            continue
        row = groups.setdefault(g, {"group": g, "at": e.get("queued_at"), "prs": [], "scores": [], "pending": 0,
                                    "failed": 0, "agents": {}})
        row["prs"].append(e.get("pr"))
        if e.get("state") == "done" and e.get("report"):
            sc = (e["report"].get("overall") or {}).get("score")
            if isinstance(sc, (int, float)):
                row["scores"].append(sc)
            for agent, rate in agent_pass_rates(e["report"]).items():
                row["agents"].setdefault(agent, []).append(rate)
        elif e.get("state") in ("queued", "collecting", "judging"):
            row["pending"] += 1
        else:
            row["failed"] += 1
    suite_runs = []
    for g in sorted(groups.values(), key=lambda r: r["at"] or 0):
        suite_runs.append({
            "group": g["group"], "at": g["at"], "prs": sorted(p for p in g["prs"] if p is not None),
            "avg_score": round(sum(g["scores"]) / len(g["scores"]), 1) if g["scores"] else None,
            "done": len(g["scores"]), "pending": g["pending"], "failed": g["failed"],
            "agents": {a: round(sum(v) / len(v), 3) for a, v in g["agents"].items()},
        })
    agents_over_time = []
    for e in done:
        agents_over_time.append({"at": e.get("finished_at"), "pr": e.get("pr"), "rates": agent_pass_rates(e["report"])})
    return {"suite": suite, "per_pr": {str(k): v for k, v in per_pr.items()}, "suite_runs": suite_runs,
            "agents_over_time": agents_over_time[-60:]}


CODE_RE = re.compile(r"^\s*([A-Z]\d{1,2})\b")


def _score_key(s: dict[str, Any]) -> str:
    m = CODE_RE.match(s.get("check", ""))
    return m.group(1) if m else f"{_norm_agent(s.get('agent', ''))}:{s.get('check', '').strip().lower()[:40]}"


def compare(a: dict[str, Any], b: dict[str, Any]) -> dict[str, Any]:
    """Two evals of one PR, check by check. Agreement counts exact pass/warn/fail matches."""
    ra, rb = a.get("report") or {}, b.get("report") or {}
    sa = {_score_key(s): s for s in ra.get("scores") or []}
    sb = {_score_key(s): s for s in rb.get("scores") or []}
    rows = []
    same = total = 0
    for key in sorted(set(sa) | set(sb)):
        x, y = sa.get(key), sb.get(key)
        rx, ry = (x or {}).get("result"), (y or {}).get("result")
        both = rx in ("pass", "warn", "fail") and ry in ("pass", "warn", "fail")
        if both:
            total += 1
            same += rx == ry
        rows.append({"key": key, "check": (x or y or {}).get("check", key), "agent": _norm_agent((x or y or {}).get("agent", "")),
                     "a": rx, "b": ry, "agree": (rx == ry) if both else None,
                     "a_evidence": (x or {}).get("evidence", "")[:300], "b_evidence": (y or {}).get("evidence", "")[:300]})
    oa, ob = (ra.get("overall") or {}).get("score"), (rb.get("overall") or {}).get("score")
    return {
        "a": {"id": a.get("id"), "model": a.get("model"), "score": oa, "findings": len(ra.get("findings") or [])},
        "b": {"id": b.get("id"), "model": b.get("model"), "score": ob, "findings": len(rb.get("findings") or [])},
        "agreement": round(same / total, 3) if total else None, "compared": total,
        "score_gap": abs(oa - ob) if isinstance(oa, (int, float)) and isinstance(ob, (int, float)) else None,
        "rows": rows,
    }


# ---------------------------------------------------------------------------
# Lessons (mirrors templates/scripts/dispatch_kiro_event.py and kiro_learn_check.py)
# ---------------------------------------------------------------------------

LESSONS_PATH = ".github/kiro-lessons.md"
LESSON_ROLES = ("planner", "implementer", "reviewer", "approver", "scribe", "worker", "all")
MAX_LESSONS = 30
MAX_LESSONS_BYTES = 16_000
PROTECTED_TERMS = ("kiro-needs-owner", "kiro-approved-to-merge", "KIRO_APPROVER_MERGE", "gh pr merge",
                   "force-push", "--force", "--no-verify")
CREDENTIAL_RE = re.compile(r"kc_wh[ks]_|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----")
HIDDEN_RE = re.compile("<!--|[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]")
URL_RE = re.compile(r"https?://[^\s)>\]`'\"]+")
LESSON_ID_RE = re.compile(r"^##\s+L-(\d{3})\s", re.M)
LESSON_HEAD_RE = re.compile(r"^##\s+(L-\d{3})\s+(.*?)\s*$")
FIELD_RE = re.compile(r"^(Applies to|Rule|Why|Evidence|Watch|Added|Review by):\s*(.*?)\s*$")
#: Word overlap at or above this counts as "the same lesson" (Jaccard on content words).
SIMILAR_AT = 0.35
STOPWORDS = frozenset("""a an and are as at be before but by call can do does each every for from has have if in
into is it its never not of on once only or run same so than that the their them then there this to under use
was when where which while with without you your""".split())
HEADER = "# Kiro lessons\n\nThe owner approves every change to this file by merging a kiro-learn pull request."


def lesson_role(agent: str, suggested: str = "") -> str:
    """The narrowest role a lesson should apply to.

    The finding's own agent wins over a judge's ``all``: a rule about the implementer's
    tests belongs in the implementer's prompt, not in every agent's."""
    a = _norm_agent(agent)
    if a == "github-worker":
        a = "worker"
    s = (suggested or "").strip().lower()
    if s in LESSON_ROLES and s != "all":
        return s
    if a in LESSON_ROLES and a != "all":
        return a
    return "all"


def _one_line(text: str, limit: int) -> str:
    s = re.sub(r"\s+", " ", text or "").strip()
    return s if len(s) <= limit else s[: limit - 1].rstrip() + "…"


def lesson_problems(text: str, repo: str) -> list[str]:
    """Why ``text`` would fail learn-check, or []. Covers the rules a single entry can break."""
    problems = []
    if HIDDEN_RE.search(text):
        problems.append("hidden text (an HTML comment or an invisible character)")
    if CREDENTIAL_RE.search(text):
        problems.append("a credential-shaped string")
    for url in URL_RE.findall(text):
        if not url.startswith(f"https://github.com/{repo}"):
            problems.append(f"a link outside this repository: {url[:80]}")
    lowered = text.lower()
    for term in PROTECTED_TERMS:
        if term.lower() in lowered:
            problems.append(f"it mentions {term!r}, a decision the owner keeps (edit such lessons by hand)")
    return problems


def parse_lessons(text: str) -> list[dict[str, Any]]:
    """Every `## L-NNN` entry with its fields and its exact text block."""
    out: list[dict[str, Any]] = []
    cur: dict[str, Any] | None = None
    for line in (text or "").splitlines():
        head = LESSON_HEAD_RE.match(line)
        if head:
            cur = {"id": head.group(1), "title": head.group(2), "fields": {}, "lines": [line]}
            out.append(cur)
            continue
        if cur is None:
            continue
        if line.startswith("## ") or line.startswith("# "):
            cur = None
            continue
        cur["lines"].append(line)
        f = FIELD_RE.match(line)
        if f:
            cur["fields"][f.group(1)] = f.group(2)
    for e in out:
        while e["lines"] and not e["lines"][-1].strip():
            e["lines"].pop()
        e["block"] = "\n".join(e["lines"])
        fl = e["fields"]
        e.update({"roles": [r.strip() for r in fl.get("Applies to", "").split(",") if r.strip()],
                  "rule": fl.get("Rule", ""), "why": fl.get("Why", ""), "evidence": fl.get("Evidence", ""),
                  "watch": fl.get("Watch", ""), "added": fl.get("Added", ""), "review_by": fl.get("Review by", "")})
        del e["lines"]
    return out


def _words(text: str) -> set[str]:
    return {w for w in re.findall(r"[a-z][a-z0-9_-]{2,}", (text or "").lower()) if w not in STOPWORDS}


def similarity(a: str, b: str) -> float:
    wa, wb = _words(a), _words(b)
    if not wa or not wb:
        return 0.0
    return round(len(wa & wb) / len(wa | wb), 3)


def find_similar(rule: str, lessons: list[dict[str, Any]], open_prs: list[dict[str, Any]]) -> dict[str, Any] | None:
    """The closest existing lesson, in force or waiting in an open PR, if close enough."""
    best: dict[str, Any] | None = None
    for les in lessons:
        score = similarity(rule, les["title"] + " " + les["rule"])
        if score >= SIMILAR_AT and (best is None or score > best["score"]):
            best = {"where": "in force", "id": les["id"], "title": les["title"], "rule": les["rule"], "score": score}
    for pr in open_prs:
        for les in parse_lessons(pr.get("body") or ""):
            score = similarity(rule, les["title"] + " " + les["rule"])
            if score >= SIMILAR_AT and (best is None or score > best["score"]):
                best = {"where": "open PR", "id": les["id"], "title": les["title"], "rule": les["rule"],
                        "score": score, "pr": pr.get("number"), "url": pr.get("url")}
    return best


def next_lesson_id(existing: str, open_prs: list[dict[str, Any]], used: set[int] | None = None) -> str:
    """After every id in force, in open kiro-learn PRs, and in ``used`` (ids any kiro-learn PR
    ever named, merged or closed), so an id is never reused, even after its lesson was removed."""
    ids = [int(x) for x in LESSON_ID_RE.findall(existing)] + list(used or ())
    for pr in open_prs:
        ids += [int(x) for x in re.findall(r"L-(\d{3})", (pr.get("body") or "") + " " + (pr.get("title") or ""))]
    return f"L-{(max(ids) + 1) if ids else 1:03d}"


def short_title(text: str, limit: int = 60) -> str:
    """The first clause of ``text``, cut at a word boundary, with no trailing ellipsis."""
    s = re.sub(r"\s+", " ", text or "").strip()
    s = re.split(r"(?<=[.;:!?])\s|\s[-–—]\s|,\s(?:so|which|and|but)\s", s, maxsplit=1)[0].rstrip(".;:!? ")
    if len(s) <= limit:
        return s
    cut = s[:limit].rsplit(" ", 1)[0]
    return cut.rstrip(",;: ")


def _base(existing: str) -> str:
    return existing.rstrip("\n") if existing.strip() else HEADER


def lesson_entry(finding: dict[str, Any], ev: dict[str, Any], existing: str, today: float | None = None,
                 open_prs: list[dict[str, Any]] | None = None, used: set[int] | None = None) -> dict[str, Any]:
    """A new lesson for ``finding`` appended after the lessons in ``existing``."""
    today = today or time.time()
    open_prs = open_prs or []
    ids = LESSON_ID_RE.findall(existing)
    if len(ids) >= MAX_LESSONS:
        return {"error": f"the lessons file already has {len(ids)} entries (limit {MAX_LESSONS}); retire one first"}
    next_id = next_lesson_id(existing, open_prs, used)
    fix = finding.get("fix") or {}
    if (fix.get("type") or "lesson") != "lesson":
        return {"error": f"this finding's fix is a {fix.get('type')} change, not a lesson: apply it where its target says"}
    role = lesson_role(finding.get("agent", ""), fix.get("role", ""))
    rule = _one_line(fix.get("change") or finding.get("what") or "", 600)
    title = short_title(finding.get("what") or rule)
    if not rule:
        return {"error": "the finding has no fix text to turn into a rule"}
    entry = "\n".join(line for line in [
        f"## {next_id} {title}",
        f"Applies to: {role}",
        f"Rule: {rule}",
        f"Why: {_one_line(finding.get('what', ''), 300)}",
        f"Evidence: #{ev.get('pr')}",
        f"Watch: {_one_line(finding.get('evidence', ''), 200)}" if finding.get("evidence") else "",
        "Added: " + time.strftime("%Y-%m-%d", time.gmtime(today)),
        "Review by: " + time.strftime("%Y-%m-%d", time.gmtime(today + 90 * 86400)),
    ] if line)
    problems = lesson_problems(entry, ev.get("repo") or "")
    if problems:
        return {"error": "this lesson would fail learn-check: " + "; ".join(problems)}
    new_text = _base(existing) + "\n\n" + entry + "\n"
    if len(new_text.encode("utf-8")) > MAX_LESSONS_BYTES:
        return {"error": f"the lessons file would pass {MAX_LESSONS_BYTES} bytes; retire a lesson first"}
    return {"id": next_id, "role": role, "entry": entry, "text": new_text, "action": "Add"}


def lesson_update(finding: dict[str, Any], ev: dict[str, Any], existing: str, target: str,
                  today: float | None = None) -> dict[str, Any]:
    """Fold ``finding`` into lesson ``target``: new rule, added evidence, review date pushed out."""
    today = today or time.time()
    lessons = {les["id"]: les for les in parse_lessons(existing)}
    les = lessons.get(target)
    if not les:
        return {"error": f"{target} is not in the lessons file on the default branch"}
    fix = finding.get("fix") or {}
    rule = _one_line(fix.get("change") or les["rule"], 600)
    roles = sorted(set(les["roles"]) | {lesson_role(finding.get("agent", ""), fix.get("role", ""))})
    if "all" in roles:
        roles = ["all"]
    evidence = les["evidence"] or ""
    if f"#{ev.get('pr')}" not in evidence:
        evidence = (evidence + ", " if evidence else "") + f"#{ev.get('pr')}"
    entry = "\n".join(line for line in [
        f"## {target} {les['title']}",
        "Applies to: " + ", ".join(roles),
        f"Rule: {rule}",
        f"Why: {les['why'] or _one_line(finding.get('what', ''), 300)}",
        f"Evidence: {evidence}",
        f"Watch: {les['watch']}" if les["watch"] else "",
        f"Added: {les['added']}" if les["added"] else "",
        "Review by: " + time.strftime("%Y-%m-%d", time.gmtime(today + 90 * 86400)),
    ] if line)
    problems = lesson_problems(entry, ev.get("repo") or "")
    if problems:
        return {"error": "this lesson would fail learn-check: " + "; ".join(problems)}
    new_text = existing.replace(les["block"], entry, 1)
    if not new_text.endswith("\n"):
        new_text += "\n"
    return {"id": target, "role": ", ".join(roles), "entry": entry, "text": new_text, "action": "Edit"}


def lesson_remove(existing: str, target: str) -> dict[str, Any]:
    lessons = {les["id"]: les for les in parse_lessons(existing)}
    les = lessons.get(target)
    if not les:
        return {"error": f"{target} is not in the lessons file on the default branch"}
    if any(t.lower() in les["block"].lower() for t in PROTECTED_TERMS):
        return {"error": f"{target} mentions a decision the owner keeps; remove it by hand"}
    new_text = re.sub(r"\n{3,}", "\n\n", existing.replace(les["block"], "", 1)).rstrip("\n") + "\n"
    return {"id": target, "role": ", ".join(les["roles"]), "entry": les["block"], "text": new_text, "action": "Remove"}


def lessons_overview(existing: str, open_prs: list[dict[str, Any]], evals: list[dict[str, Any]],
                     now: float | None = None) -> dict[str, Any]:
    """Count, size, age and staleness of the lessons in force, plus how often each one's
    problem still shows up in evals finished after it was added (a hint to promote it)."""
    now = now or time.time()
    today = time.strftime("%Y-%m-%d", time.gmtime(now))
    done = [e for e in evals if e.get("state") == "done" and e.get("report")]
    rows = []
    for les in parse_lessons(existing):
        added_ts = _iso((les["added"] or "") + "T00:00:00Z") if les["added"] else 0.0
        seen = []
        for e in done:
            if (e.get("finished_at") or 0) < added_ts:
                continue
            for f in e["report"].get("findings") or []:
                text = (f.get("what") or "") + " " + ((f.get("fix") or {}).get("change") or "")
                if similarity(les["title"] + " " + les["rule"], text) >= SIMILAR_AT:
                    seen.append(e.get("pr"))
                    break
        rows.append({
            "id": les["id"], "title": les["title"], "roles": les["roles"], "rule": les["rule"],
            "evidence": les["evidence"], "added": les["added"], "review_by": les["review_by"],
            "age_days": int((now - added_ts) / 86400) if added_ts else None,
            "overdue": bool(les["review_by"]) and les["review_by"] < today,
            "seen_again": sorted({p for p in seen if p is not None}),
        })
    pending = []
    for pr in open_prs:
        for les in parse_lessons(pr.get("body") or ""):
            pending.append({"id": les["id"], "title": les["title"], "pr": pr.get("number"), "url": pr.get("url")})
    return {"count": len(rows), "max": MAX_LESSONS, "bytes": len(existing.encode("utf-8")), "max_bytes": MAX_LESSONS_BYTES,
            "lessons": rows, "pending": pending, "open_prs": [{"number": p.get("number"), "url": p.get("url"),
                                                               "title": p.get("title")} for p in open_prs]}


def read_lessons(gh: Callable[[list[str]], str], repo: str) -> tuple[str, str, str | None]:
    """(default branch, lessons text, file sha) from the default branch."""
    info = json.loads(gh(["api", f"repos/{repo}"]))
    base = info.get("default_branch") or "main"
    try:
        item = json.loads(gh(["api", f"repos/{repo}/contents/{LESSONS_PATH}?ref={base}"]))
        return base, base64.b64decode(item.get("content") or "").decode("utf-8", "replace"), item.get("sha")
    except RuntimeError as exc:
        if "404" in str(exc) or "Not Found" in str(exc):
            return base, "", None
        raise


PENDING_PREFIXES = ("kiro/learn-eval-", "kiro/learn-retire-")


def used_lesson_ids(gh: Callable[[list[str]], str], repo: str) -> set[int]:
    out = gh(["pr", "list", "--repo", repo, "--label", "kiro-learn", "--state", "all", "--limit", "100",
              "--json", "title,body"])
    ids: set[int] = set()
    for pr in json.loads(out or "[]"):
        ids |= {int(x) for x in re.findall(r"L-(\d{3})", (pr.get("title") or "") + " " + (pr.get("body") or ""))}
    return ids


def pending_pr(open_prs: list[dict[str, Any]]) -> dict[str, Any] | None:
    """The one open owner-side lessons PR (eval or retire), oldest first."""
    mine = [p for p in open_prs if str(p.get("headRefName") or "").startswith(PENDING_PREFIXES)]
    return sorted(mine, key=lambda p: p.get("number") or 0)[0] if mine else None


def open_learn_prs(gh: Callable[[list[str]], str], repo: str) -> list[dict[str, Any]]:
    """Open lessons PRs, read from the REST pulls list, which sees a PR the moment it exists.

    `gh pr list --label` goes through search, which can miss a PR opened seconds ago, and
    two clicks in a row then opened two PRs that overwrite each other's lessons."""
    out = gh(["api", f"repos/{repo}/pulls?state=open&per_page=100"])
    rows = []
    for p in json.loads(out or "[]"):
        head = ((p.get("head") or {}).get("ref")) or ""
        labels = {lab.get("name") for lab in p.get("labels") or []}
        if head.startswith("kiro/learn-") or "kiro-learn" in labels:
            rows.append({"number": p.get("number"), "url": p.get("html_url"), "title": p.get("title") or "",
                         "body": p.get("body") or "", "headRefName": head})
    return rows


def _file_at(gh: Callable[[list[str]], str], repo: str, ref: str) -> tuple[str, str | None]:
    try:
        item = json.loads(gh(["api", f"repos/{repo}/contents/{LESSONS_PATH}?ref={ref}"]))
        return base64.b64decode(item.get("content") or "").decode("utf-8", "replace"), item.get("sha")
    except RuntimeError as exc:
        if "404" in str(exc) or "Not Found" in str(exc):
            return "", None
        raise


def _put(gh: Callable[[list[str]], str], repo: str, branch: str, text: str, sha: str | None, message: str) -> None:
    put = ["api", "-X", "PUT", f"repos/{repo}/contents/{LESSONS_PATH}", "-f", f"message={message}",
           "-f", "content=" + base64.b64encode(text.encode()).decode(), "-f", f"branch={branch}"]
    if sha:
        put += ["-f", f"sha={sha}"]
    gh(put)


CHANGE_RE = re.compile(r"^- \*\*(Add|Edit|Remove)\*\* `(L-\d{3})`.*$", re.M)


def pending_body(changes: list[str], blocks: list[str]) -> str:
    return ("Lesson changes proposed from the Software Factory Evals tab. Every change sits in this one PR, so "
            "merging cannot drop a lesson another PR added. Merge to apply them to future runs; close to reject all; "
            "or edit `.github/kiro-lessons.md` on this branch first.\n\n## Changes\n" + "\n".join(changes) +
            "\n\n## Entries\n" + "\n\n".join("```markdown\n" + b + "\n```" for b in blocks))


def _changes_of(body: str) -> tuple[list[str], list[str]]:
    changes = CHANGE_RE.findall(body or "")
    lines = [m.group(0) for m in CHANGE_RE.finditer(body or "")]
    blocks = re.findall(r"```markdown\n(.*?)\n```", body or "", re.S)
    return lines, blocks if changes else []


def _pending_title(lines: list[str]) -> str:
    ids = [CHANGE_RE.match(x).group(2) for x in lines if CHANGE_RE.match(x)]
    acts = sorted({CHANGE_RE.match(x).group(1) for x in lines if CHANGE_RE.match(x)})
    return f"kiro-learn: {'/'.join(acts)} {', '.join(ids)} from evals"[:120]


def apply_pending(gh: Callable[[list[str]], str], repo: str, base: str, open_prs: list[dict[str, Any]],
                  build: Callable[[str], dict[str, Any]], change_line: str, now: float) -> dict[str, Any]:
    """Run ``build(current_text)`` on the pending PR's branch when one is open, else on a new
    branch from the default branch, and keep that PR's change list and title current."""
    pend = pending_pr(open_prs)
    if pend:
        branch = pend["headRefName"]
        text, sha = _file_at(gh, repo, branch)
    else:
        branch = "kiro/learn-eval-" + time.strftime("%Y%m%d-%H%M%S", time.gmtime(now))
        text, sha = _file_at(gh, repo, base)
    built = build(text)
    if built.get("error"):
        return built
    line = change_line.format(**built)
    if pend:
        lines, blocks = _changes_of(pend.get("body") or "")
        lines, blocks = lines + [line], blocks + [built["entry"]]
        _put(gh, repo, branch, built["text"], sha, f"kiro-learn: {built['action']} {built['id']}")
        gh(["pr", "edit", str(pend["number"]), "--repo", repo, "--title", _pending_title(lines),
            "--body", pending_body(lines, blocks)])
        return {"url": pend.get("url"), "branch": branch, "lesson": built["id"], "role": built.get("role", ""),
                "action": built["action"], "added_to": pend.get("number")}
    head_sha = json.loads(gh(["api", f"repos/{repo}/git/ref/heads/{base}"]))["object"]["sha"]
    gh(["api", "-X", "POST", f"repos/{repo}/git/refs", "-f", f"ref=refs/heads/{branch}", "-f", f"sha={head_sha}"])
    _put(gh, repo, branch, built["text"], sha, f"kiro-learn: {built['action']} {built['id']}")
    url = gh(["pr", "create", "--repo", repo, "--base", base, "--head", branch, "--title", _pending_title([line]),
              "--body", pending_body([line], [built["entry"]])]).strip().splitlines()[-1]
    try:
        gh(["pr", "edit", url, "--add-label", "kiro-learn"])
    except RuntimeError:
        pass  # the label is optional
    return {"url": url, "branch": branch, "lesson": built["id"], "role": built.get("role", ""), "action": built["action"]}


def open_lesson_pr(gh: Callable[[list[str]], str], repo: str, ev: dict[str, Any], finding: dict[str, Any],
                   now: float | None = None, mode: str = "new", target: str = "", force: bool = False) -> dict[str, Any]:
    """Add one finding to the pending lessons PR (opening it when none is open): a new lesson,
    or an edit of lesson ``target``. A rule close to a lesson in force or pending comes back
    as ``similar`` with nothing written, unless ``force``."""
    now = now or time.time()
    info = json.loads(gh(["api", f"repos/{repo}"]))
    base = info.get("default_branch") or "main"
    open_prs = open_learn_prs(gh, repo)
    fix = finding.get("fix") or {}
    if (fix.get("type") or "lesson") != "lesson":
        return {"error": f"this finding's fix is a {fix.get('type')} change, not a lesson: apply it where its target says"}
    used = used_lesson_ids(gh, repo)
    if mode != "update" and not force:
        in_force, _ = _file_at(gh, repo, base)
        match = find_similar(fix.get("change") or finding.get("what") or "", parse_lessons(in_force), open_prs)
        if match:
            return {"similar": match, "code": "similar"}

    def build(text: str) -> dict[str, Any]:
        if mode == "update":
            return lesson_update(finding, ev, text, target, now)
        return lesson_entry(finding, ev, text, now, open_prs, used)

    line = "- **{action}** `{id}` for {role}: from the eval of #" + str(ev.get("pr")) + \
        f" (finding {finding.get('id')}, {finding.get('severity')}, judge {ev.get('model')})"
    return apply_pending(gh, repo, base, open_prs, build, line, now)


def open_retire_pr(gh: Callable[[list[str]], str], repo: str, target: str, reason: str,
                   now: float | None = None) -> dict[str, Any]:
    """Add the removal of lesson ``target`` to the pending lessons PR (opening it when none is open)."""
    now = now or time.time()
    info = json.loads(gh(["api", f"repos/{repo}"]))
    base = info.get("default_branch") or "main"
    open_prs = open_learn_prs(gh, repo)
    line = "- **{action}** `{id}`: " + (_one_line(reason, 200) or "retired by the owner")
    return apply_pending(gh, repo, base, open_prs, lambda text: lesson_remove(text, target), line, now)


# ---------------------------------------------------------------------------
# PR comment and CloudWatch
# ---------------------------------------------------------------------------

COMMENT_MARKER = "<!-- kiro-eval -->"


def pr_comment(ev: dict[str, Any]) -> str:
    """The eval for the PR page: scores and findings, no tool output or evidence."""
    rep = ev.get("report") or {}
    overall = rep.get("overall") or {}
    n = ev.get("numbers") or {}
    lines = [
        COMMENT_MARKER,
        f"### Software Factory eval: {overall.get('score', '?')}/100 ({overall.get('verdict', '')})",
        f"Judge `{ev.get('model')}`. Pipeline: {n.get('runs', '?')} runs, {n.get('credits', '?')} credits, "
        f"{n.get('rounds', '?')} review rounds, {round((n.get('wait_s') or 0) / 60, 1)} min waiting.",
        "",
        _one_line(rep.get("summary", ""), 900),
        "",
    ]
    findings = rep.get("findings") or []
    if findings:
        lines += ["| | Severity | Agent | Finding | Fix |", "|---|---|---|---|---|"]
        for f in findings[:12]:
            fix = f.get("fix") or {}
            target = f" `{fix.get('target')}`" if fix.get("target") else ""
            lines.append("| {} | {} | {} | {} | {}{} |".format(
                f.get("id", ""), f.get("severity", ""), _norm_agent(f.get("agent", "")),
                _one_line(f.get("what", ""), 220).replace("|", "\\|"), fix.get("type", ""), target.replace("|", "\\|")))
    steps = rep.get("human_steps") or []
    if steps:
        lines += ["", "**For the owner:**"] + [f"- {_one_line(s, 240)}" for s in steps[:6]]
    lines += ["", "_Suggestions only; nothing was changed. Full report in the Software Factory app._"]
    text = "\n".join(lines)
    return CREDENTIAL_RE.sub("[redacted]", text)


def otlp_metrics(ev: dict[str, Any], now: float | None = None) -> dict[str, Any]:
    """OTLP/HTTP JSON metrics for one finished eval: numbers only, never text."""
    now_ns = str(int((now or time.time()) * 1e9))
    rep = ev.get("report") or {}
    n = ev.get("numbers") or {}
    base = [{"key": "repo", "value": {"stringValue": ev.get("repo") or ""}},
            {"key": "pr", "value": {"stringValue": str(ev.get("pr"))}},
            {"key": "judge_model", "value": {"stringValue": ev.get("model") or ""}},
            {"key": "source", "value": {"stringValue": ev.get("source") or "manual"}}]

    def gauge(name: str, value: float | None, unit: str = "1", extra: list[dict[str, Any]] | None = None) -> dict[str, Any] | None:
        if not isinstance(value, (int, float)):
            return None
        return {"name": name, "unit": unit, "gauge": {"dataPoints": [
            {"asDouble": float(value), "timeUnixNano": now_ns, "attributes": base + (extra or [])}]}}

    sev = {"high": 0, "medium": 0, "low": 0}
    for f in rep.get("findings") or []:
        if f.get("severity") in sev:
            sev[f["severity"]] += 1
    metrics = [
        gauge("kiro_factory.eval.score", (rep.get("overall") or {}).get("score")),
        gauge("kiro_factory.eval.pipeline_credits", n.get("credits")),
        gauge("kiro_factory.eval.judge_credits", ev.get("credits")),
        gauge("kiro_factory.eval.wait_seconds", n.get("wait_s"), "s"),
        gauge("kiro_factory.eval.review_rounds", n.get("rounds")),
        gauge("kiro_factory.eval.refused_commands", n.get("refusals")),
    ]
    metrics += [gauge("kiro_factory.eval.findings", v, "1", [{"key": "severity", "value": {"stringValue": k}}]) for k, v in sev.items()]
    metrics += [gauge("kiro_factory.eval.agent_pass_ratio", v, "1", [{"key": "agent", "value": {"stringValue": a}}])
                for a, v in agent_pass_rates(rep).items()]
    return {"resourceMetrics": [{
        "resource": {"attributes": [{"key": "service.name", "value": {"stringValue": "kiro-software-factory"}}]},
        "scopeMetrics": [{"scope": {"name": "software-factory.evals"}, "metrics": [m for m in metrics if m]}],
    }]}


def post_otlp(payload: dict[str, Any], url: str = "http://127.0.0.1:4318/v1/metrics", timeout: float = 5) -> int:
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    req = urllib.request.Request(url, data=json.dumps(payload).encode(), method="POST",
                                 headers={"Content-Type": "application/json"})
    with opener.open(req, timeout=timeout) as resp:
        return resp.status


# ---------------------------------------------------------------------------
# Auto-eval
# ---------------------------------------------------------------------------


def _iso(value: Any) -> float:
    try:
        from datetime import datetime, timezone

        return datetime.fromisoformat(str(value).replace("Z", "+00:00")).astimezone(timezone.utc).timestamp()
    except (TypeError, ValueError):
        return 0.0


def credits_today(evals: list[dict[str, Any]], source: str = "auto", now: float | None = None) -> float:
    day = time.strftime("%Y-%m-%d", time.gmtime(now or time.time()))
    total = 0.0
    for e in evals:
        if e.get("source") != source:
            continue
        if time.strftime("%Y-%m-%d", time.gmtime(e.get("queued_at") or 0)) != day:
            continue
        c = e.get("credits")
        total += float(c) if isinstance(c, (int, float)) else 0.0
    return round(total, 2)


def merged_to_eval(merged: list[dict[str, Any]], evals: list[dict[str, Any]], repo: str,
                   since: float | None, limit: int = 3) -> list[int]:
    """Merged delivery PRs, merged after ``since``, with no eval yet (any source, any state)."""
    seen = {int(e.get("pr") or 0) for e in evals if (e.get("repo") or "").lower() == repo.lower()}
    out = []
    for pr in sorted(merged, key=lambda p: _iso(p.get("mergedAt"))):
        if not (pr.get("headRefName") or "").startswith("kiro/issue-"):
            continue
        if since and _iso(pr.get("mergedAt")) < since:
            continue
        if int(pr["number"]) in seen:
            continue
        out.append(int(pr["number"]))
    return out[:limit]

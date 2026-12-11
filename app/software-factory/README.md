# Software Factory (Kiro Crew app)

The control room for the delivery pipeline described in this repository. It observes;
it never labels, dispatches or merges, so the no-orchestrator design of the pipeline is
unchanged.

What the page shows:

| Tab | Source | Content |
|---|---|---|
| Board | GitHub via `gh` | Every issue carrying a `kiro-*` label as a card in its stage (planning, needs owner, implementing, in review, fixing, gate, approving, ready, parked, shipped), time in stage, CI state, review rounds, credits, one bar per agent hop; a pulsing card means an agent is running on it right now |
| Agent runs | `~/.kiro/crew/webhook_runs.json` joined to `~/.kiro/sessions` | Each webhook run: agent template, hop kind, issue or PR, outcome, duration, model, tool calls, credits; "steps" opens the transcript, "watch" follows a live one |
| Run drawer: Steps / **Trace** / JSON | the run's `messages.jsonl` | Steps is the transcript as a list. Trace is the same run as a span tree on one time axis: run → turn → model spans and tool spans, each bar placed and sized by its real start and duration, colored by kind (model, shell, read, edit; red outline when refused or failed), with a summary strip (spans, duration, tool time vs model time, credits), a filter box, collapse to turns, and a detail panel per span with start offset, duration, approval wait, input and output. JSON is the raw span list |
| Agents | same | Per template: runs, failures, average and p90 duration, average credits, model, last outcome; runs and credits per day for 14 days |
| Infrastructure | `gh api` + gateway files | Actions runner, inbound-webhook switch, sources, installed templates, recent workflow runs |

Clicking a board card opens the issue's timeline of hops with links to the issue, PR
and docs PR; each hop opens its transcript.

How the trace gets its timings: kiro-cli writes `tool_call` and `tool_result` together
when a tool finishes, so those two stamps are equal. The span start is the
`pending_interaction` record (the tool was requested), the approval wait ends at
`interaction_resolved`, and the span ends at `tool_result`. A model span is the gap
between one tool's end and the next tool's request, with the assistant text produced in
that gap as its output. Credits exist per turn only (`usage_summary`), so they sit on
the turn span. No judge, no scores: it is the real run, read back.

## The headline numbers

Validated by hand against GitHub timelines and `kirocrew usage` (Kiro Crew 0.15, December 2026); `backend/tests/test_metrics.py` pins each rule.

| Card | Definition | Source |
|---|---|---|
| In flight | Items in an agent stage (planning, implementing, review, fixing, gate, approving) with activity in the last hour or a live run | board |
| Stuck | Items in an agent stage with no live run and no activity for over an hour; nothing will move them until someone re-labels | board |
| Ready to merge / Shipped | `kiro-approved-to-merge` on the PR / PR merged | labels |
| Median agent time | Issue opened → first `kiro-approved-to-merge` label (or `kiro-ready-to-merge` for PRs from before the approver), ready and shipped items only | PR timeline |
| Median merge wait | That label → merge: the owner's time, kept apart from the agents' | PR timeline |
| Review rounds / PR | `kiro-review` label events per delivery PR | PR timeline |
| Gate pass | Share of `<!-- kiro-gate -->` comments that read PASS, over every delivery PR updated in the last 60 days, closed ones included | PR timeline |
| Run success (7d) | Completed agent runs ÷ (agent runs + lifecycle workflow runs that failed before reaching an agent, such as HTTP 401 or 503) | webhook runs, workflow runs |
| Credits | Per hook session from `kirocrew usage --by session` (last 30 days); older runs fall back to the transcript's `usage_summary` | gateway usage ledger |
| Lessons | `## L-NNN` entries in `.github/kiro-lessons.md` on the default branch | repository |

A finished webhook session leaves `session_map.json`, so runs are joined to their transcripts by the `trusted-main-<run id>-<attempt>` path in the dispatcher's control-plane message, and to issues and PRs by its `item number` and `delivery issue` lines.

## Install

On the gateway host that runs the pipeline (for a remote factory, the EC2 box), as the
user the gateway runs as, from a normal terminal:

```bash
git pull
scripts/install-app.sh
```

The script builds the page (`npm`), installs the app, grants execution trust to this
app alone, and enables it. Reload the dashboard and **Software Factory** is in the
sidebar under Apps. No gateway restart is needed.

Done by hand, the same steps are:

```bash
cd app/software-factory/ui && npm install && npm run build && cd -
kirocrew app install ./app/software-factory
kirocrew app enable software-factory        # refused until the app is trusted, see below
```

### Trust

Kiro Crew runs apps that did not ship inside the package as **third-party**, and
third-party execution is deny-by-default: `kirocrew app enable` is refused with
"third-party app execution is disabled" until you grant trust. Two ways:

- **Dashboard** (one click): Apps → Library → Software Factory → Enable. A consent
  dialog names what the app receives; confirming grants trust to this app only and
  enables it.
- **Terminal**: add `software-factory` to both `agent.apps_trusted` and
  `agent.apps_trusted_local` (the second marks a locally installed source). The
  install script does exactly this, merging into whatever is already listed.

Do not set `agent.apps_allow_third_party=true`, and leave the **Trust every third-party app** switch under Settings → Security → Third-party apps **off**. That switch trusts every app you install later, with your files, saved credentials and internet access, and skips the consent dialog. The same page lists `software-factory` as `trusted` once the script has run; that per-app entry is all this app needs.

After the install, **hard reload the dashboard** (Cmd+Shift+R or Ctrl+Shift+R). The sidebar is read once at page load, so the new entry can be missing until you do. A missing entry does not mean the app is untrusted: check Apps → Library first, where it should read **Enabled**.

An app runs with the gateway's own privileges; there is no sandbox around it. This
one is stdlib Python, read-only apart from its own `data/` folder, and short enough to
read: `backend/server.py`.

### Updating

After a change: `scripts/install-app.sh` again (or `npm run build` in `ui/` and
`kirocrew app install ./app/software-factory`). The install replaces the copy under
`~/.kiro/crew/apps/software-factory/` and restarts the backend; trust is kept.

## Configuration

The watched repository has no real default (the placeholder is `OWNER/REPO`). Set it with
`REPO=owner/name scripts/install-app.sh`, or write
`~/.kiro/crew/apps/software-factory/data/config.json` as `{"repo": "owner/name"}` and
disable/enable the app so the backend restarts. The backend port is chosen by the
gateway (`port: auto`); the dashboard reaches it through `/apps/software-factory/api/`.

## Requirements

* `gh` logged in on the gateway host with read access to the repository.
* The app must run on the **same gateway** that executes the webhook hops. Runs and
  transcripts are read from that gateway's own files; a gateway elsewhere sees only the
  GitHub side of the board.

## Data

* `data/config.json`: the watched repository.
* `data/runs_ledger.json`: every webhook run seen for the repository. The gateway
  keeps only the last 50 runs; this ledger keeps all of them.

Nothing is written anywhere else. Secrets are never read: the webhook token file holds
hashes and labels only, and the app reads it solely for the enabled switch, source
labels and last-used times.

## Layout

```
software-factory/
├── app.json              manifest
├── assets/icon.png
├── backend/server.py     stdlib HTTP backend (gh + gateway files → JSON)
└── ui/
    ├── package.json      vite + react toolchain
    ├── vite.config.ts
    ├── src/App.tsx       the page
    └── dist/index.mjs    built bundle (committed; the install copies it)
```

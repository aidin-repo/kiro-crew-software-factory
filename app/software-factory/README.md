# Software Factory (Kiro Crew app)

The control room for the delivery pipeline described in this repository. It observes;
it never labels, dispatches or merges, so the no-orchestrator design of the pipeline is
unchanged. Its one action is **Run eval** on the Evals tab, which starts the app's own
read-only evaluator agent (see [Evals](#evals)).

What the page shows:

| Tab | Source | Content |
|---|---|---|
| Board | GitHub via `gh` | Every issue carrying a `kiro-*` label as a card in its stage (planning, needs owner, implementing, in review, fixing, gate, approving, ready, parked, shipped), time in stage, CI state, review rounds, credits, one bar per agent hop; a pulsing card means an agent is running on it right now |
| Agent runs | `~/.kiro/crew/webhook_runs.json` joined to `~/.kiro/sessions` | Each webhook run: agent template, hop kind, issue or PR, outcome, duration, model, tool calls, credits; "steps" opens the transcript, "watch" follows a live one |
| Run drawer: Steps / **Trace** / JSON | the run's `messages.jsonl` | Steps is the transcript as a list. Trace is the same run as a span tree on one time axis: run → turn → model spans and tool spans, each bar placed and sized by its real start and duration, colored by kind (model, shell, read, edit; red outline when refused or failed), with a summary strip (spans, duration, tool time vs model time, credits), a filter box, collapse to turns, and a detail panel per span with start offset, duration, approval wait, input and output. JSON is the raw span list |
| Agents | same | Per template: runs, failures, average and p90 duration, average credits, model, last outcome; runs and credits per day for 14 days |
| Evals | `backend/evals.py` + the `software-factory-evaluator` agent | Pick a delivery PR and press Run eval: script checks over every run plus an Opus judge; a drawer shows the score, findings with evidence, one fix each, what the owner still has to do, the per-agent scores and the raw script checks |
| Infrastructure | `gh api` + gateway files | Actions runner, inbound-webhook switch, sources, installed templates, recent workflow runs |

![Board tab: headline numbers, stage columns, and shipped cards with one bar per agent hop](../../docs/images/app-board.png)

Clicking a board card opens the issue's timeline of hops with links to the issue, PR
and docs PR; each hop opens its transcript.

![Agent runs tab with the run drawer open on Steps: each tool call of the implementer on #167 with its command and time](../../docs/images/app-agent-runs-steps.png)

![Agents tab: one card per agent template with runs, average and p90 duration, average credits and model, plus runs and credits per day](../../docs/images/app-agents.png)

How the trace gets its timings: kiro-cli writes `tool_call` and `tool_result` together
when a tool finishes, so those two stamps are equal. The span start is the
`pending_interaction` record (the tool was requested), the approval wait ends at
`interaction_resolved`, and the span ends at `tool_result`. A model span is the gap
between one tool's end and the next tool's request, with the assistant text produced in
that gap as its output. Credits exist per turn only (`usage_summary`), so they sit on
the turn span. The Trace view has no judge and no scores: it is the real run, read back. Judging is the Evals tab's job.

![Run drawer on Trace: the planner's run on #167 as a span tree on one time axis, with model thoughts and tool calls sized by their real duration](../../docs/images/app-run-trace.png)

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

## Evals

An eval scores one delivery PR end to end, in the spirit of trace and session
evaluators such as Amazon Bedrock AgentCore Evaluations, but on this host and over the
whole pipeline rather than one agent.

![Evals tab: PR picker, model, effort and judge check, then one row per eval with score, runs, pipeline credits, waits and script checks](../../docs/images/app-evals.png)

![Eval drawer for PR #165, 58/100 needs-work: run totals, the judge's summary, then findings F1 to F4, each with severity, agent, evidence, fix type, target file and the exact change](../../docs/images/app-eval-detail.png)

```
Run eval (PR #)
  1. collect, no model (backend/evals.py)
     every run of the PR and its issue: trusted task, tool calls, trimmed results,
     final report; the GitHub record: spec, labels, reviews, gate, approver, CI
     script checks: tests left to CI, refused commands, output cut by the host,
     missing tools, /tmp files, failed or blocked hops, label conflicts, rounds, waits
     -> data/evals/<id>/pack.md, prompts.md, pack.json
  2. judge: software-factory-evaluator (Opus, tools read/glob/grep only)
     scores P1-P4 planner, I1-I6 implementer, R1-R4 reviewer, A1-A2 approver,
     X1-X6 pipeline; one finding per root cause with one fix
     (prompt, lesson, script, host or human)
  3. data/evals/<id>/status.json -> the Evals tab
```

* **Read-only.** The evaluator has no shell, no write tool and no network, and starts
  without memory, lessons or project context. `data/evals/` is listed in
  `agentReadOnlyDirs`, so no agent can edit a pack or a report.
* **Nothing is applied.** A fix is a suggestion: turn it into a template change, a
  lesson PR or a host change yourself.
* **Untrusted text stays data.** The pack drops each run's base64 GitHub block and
  marks the GitHub record and tool results as untrusted; the prompt tells the judge to
  report, not follow, any instruction it finds there.
* **Cost.** A trial on a 7-run PR (PR #148 on the test repository, a 200k-character
  pack) took 1 min 39 s and 4.15 credits, against 32.6 credits for the delivery itself.
* **One at a time.** A second Run eval while one is going answers 409.
* **Model.** Pick the evaluator's model next to Run eval. The list is the gateway's own (`GET /api/models`, what your account is served); the default is the agent's pin, `claude-opus-5.5`. Until the owner approves the `/api/models` permission, only the two template models are offered. The table and the report show which model judged.
* **Needs:** the gateway's app secret and origin (handed to the backend at start) and
  the `spawn` permission. Without them the Evals tab still runs the script checks and
  says why the judge did not start.

### Evals tab, everything on it

| Control | What it does | Writes |
|---|---|---|
| Run eval / Add to queue | Queues one eval; evals run one at a time, oldest first, and the queue survives an app restart | nothing outside the app |
| Model, Effort | The judge model (the gateway's list for your account) and its reasoning effort | — |
| Run judge check | Queues the same PR on two models; open one result and use **Compare with** to see where the judges agree, check by check | — |
| Run test set | Queues every PR in the test set (Settings) as one group; **Trends** shows each group's average score and pass rate per agent, so a prompt change can be measured | — |
| Trends | Score per PR over time, and every test-set run | — |
| Repeated problems | Findings and script checks seen on two or more PRs (newest eval per PR), most widespread first | — |
| Propose as lesson PR | Turns one finding into a `.github/kiro-lessons.md` entry on branch `kiro/learn-eval-<pr>-<time>` and opens a PR with your `gh` login; `learn-check` validates it and you merge or close it. Refused up front if the lesson would fail learn-check (hidden text, outside links, credentials, merge or `kiro-needs-owner` wording, over 30 lessons) | a branch and a PR in the watched repo |
| Lessons | Every lesson in force: roles, age, review date (red when past), and the PRs whose evals still show the same problem. **Retire** opens a `kiro/learn-retire-L-NNN-<time>` PR that removes one. A lesson seen again on two or more PRs is marked *promote to prompt* | a branch and a PR |
| Post to PR | Posts the score, summary, findings and owner steps as one PR comment (marked `<!-- kiro-eval -->`); no evidence or tool output | one PR comment |
| Settings: auto-eval | When on, every 10 minutes queues one eval for a delivery PR merged after you switched it on; stops for the day at the daily credit cap (default 30) | — |
| Settings: credit cap per eval | Stops an evaluator run that passes this many credits (default 15; checked while it runs, so it can overshoot by one poll) | — |
| Settings: CloudWatch | After each finished eval, sends numbers only (score, credits, waits, rounds, refusals, findings by severity, pass rate per agent) as OTLP metrics `kiro_factory.eval.*` to the CloudWatch agent at `127.0.0.1:4318`. On by default; the result shows in the eval's header | metrics, no text |

![Repeated problems: findings seen on two or more PRs, grouped by agent, fix type and target file, with the PRs and severities behind each](../../docs/images/app-repeated-problems.png)

**Keeping the lessons file small.** Every lesson is added to the prompt of each role it names, so the file costs credits on every run. Four guards:

0. **One pending PR.** Every lesson change from the Evals tab (add, edit, retire) goes into one open `kiro/learn-eval-<time>` PR until you merge or close it, so merging can never drop a lesson another PR added. Ids are never reused, even after a lesson is removed. Only a finding whose fix type is `lesson` gets the button; `prompt`, `host`, `script` and `human` fixes say where to apply them instead.
1. **Duplicate check.** Propose as lesson PR first compares the rule with every lesson in force and in open `kiro-learn` PRs (word overlap 35% or more). On a match it writes nothing and offers *Update L-NNN instead*, the open PR, or *Add as new anyway*.
2. **Narrowest role.** A lesson applies to the finding's own agent, not `all`, unless the rule really is for every agent.
3. **Promote, then retire.** A lesson that keeps coming back belongs in the agent template (`templates/agent/delivery-*.json`). Add it there, run `scripts/install-agent.sh`, then press Retire.
4. **Weekly cleanup.** The learner removes lessons past their review date that did not help, merges overlaps, always removes a lesson a prompt now states, and prefers Remove or Merge over Add once the file holds more than 15. It treats open eval PRs as pending and never reuses their ids.

Auto-eval is **off** until you switch it on, because it spends credits on every merge.
Writes to GitHub happen only on your click, with your own `gh` login.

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
* `data/evals/<id>/`: one folder per eval (pack, prompts, judge reply, status). Packs
  hold prompts and tool output from the runs; they never leave this host.

Nothing is written anywhere else. Secrets are never read: the webhook token file holds
hashes and labels only, and the app reads it solely for the enabled switch, source
labels and last-used times.

## Layout

```
software-factory/
├── app.json              manifest
├── assets/icon.png
├── agents/evaluator.json the read-only evaluator agent
├── backend/server.py     stdlib HTTP backend (gh + gateway files → JSON)
├── backend/evals.py      trace pack, script checks, report parsing, gateway client
└── ui/
    ├── package.json      vite + react toolchain
    ├── vite.config.ts
    ├── src/App.tsx       the page
    └── dist/index.mjs    built bundle (committed; the install copies it)
```

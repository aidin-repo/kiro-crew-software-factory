# AGENTS.md: how to help a person install this

You are a coding agent that has opened this repository. This file tells you what it is, how to set it up for the person you are helping, which steps you can run yourself, and which ones you must hand to them.

## What this is

Kiro Crew Software Factory turns a GitHub issue into a reviewed, gate-checked pull request. Six small Kiro Crew agents on the user's own machine each do one job and hand off through GitHub labels. A human merges unless the owner turns on `KIRO_APPROVER_MERGE` in the workflow. Nothing here runs in the cloud; the user's machine hosts a Kiro Crew gateway and a GitHub Actions runner.

Read, in this order, before you act: `README.md`, `docs/01-quickstart-checklist.md`, `docs/05-kiro-crew-setup.md` section 5.5. Everything else is reference.

## What you can and cannot do

The person is running you on the machine that will host the factory, or on a laptop that reaches it. Some steps need `sudo`, a dashboard click, or a secret typed by a human. Do not work around those; hand them over with the exact command.

| Step | You | Why |
|---|---|---|
| Read docs, run `--version` and `status` checks | do it | read-only |
| `scripts/install-agent.sh` | **hand over** | `~/.kiro/agents` is read-only from an agent sandbox |
| `scripts/setup-gateway.sh` | run `--check`, hand over the rest | it writes `~/.kiro/crew/config.json` (read-only for agents) and prints `sudo` lines |
| Create 6 webhook sources in the dashboard | **hand over** | dashboard only; tokens are shown once, to the human |
| `scripts/setup-github.sh OWNER/REPO` | **hand over** | the human pastes tokens; you must never see or print them |
| `scripts/install-into-repo.sh PATH` | do it | copies files into their clone; they review and merge the PR |
| `scripts/install-runner.sh OWNER/REPO` | **hand over** | downloads a binary that runs as the user; `SERVICE=1` needs `sudo` |
| Start the runner | **hand over** | a process that outlives your session |
| `scripts/install-app.sh` | **hand over** | `kirocrew app install` is refused from any process but the dashboard owner's; it also grants execution trust, which is the human's call |
| `scripts/preflight.sh OWNER/REPO` | do it | read-only |
| `scripts/smoke-test.sh OWNER/REPO` | ask first, then `CLEANUP=1` | creates a real issue, branch and PR under their account |

If `kirocrew config set` or `install-agent.sh` says read-only, that is the sandbox, not a bug. Tell the person to run the same command in their own terminal.

## Onboarding procedure

Work through this with the person. Stop at each hand-over and give them the command.

1. **Check prerequisites.** Run and report:

   ```bash
   kirocrew --version          # 0.11 or newer
   gh auth status              # logged in as the repo owner
   gh repo view OWNER/REPO --json visibility,isInOrganization --jq '.'   # PRIVATE, false
   node --version              # the major their CI uses
   command -v gh git node npm npx shasum python3
   ```

   A public repo or an org-owned repo stops here (README, Security model; doc 04 section 4.1). On Linux every program above should resolve to `/usr/bin`; if not, `setup-gateway.sh` will say what to move.

   **Ask which repo first.** `OWNER/REPO` in every command is a placeholder; a person who pastes it literally gets `Could not resolve to a Repository with the name 'OWNER/REPO'`. Ask for the *destination* repo: the private repo where they will write issues and the agents will open PRs. This repository (the factory) is only the installer and may be public; the destination may not. If they are unsure, list candidates with `gh repo list <owner> --visibility private --limit 30`. Also ask where it is cloned locally; if nowhere, clone it under their home (for example `~/code/<repo>`), never into an agent scratch or temp directory, which is deleted.

   Clone this factory repository under their home too (for example `~/kiro-crew-software-factory`) so the commands you hand over work in their own terminal. Every `scripts/...` command must be run from that folder; `No such file or directory` on `scripts/...` means they are in the wrong directory.

2. **Hand over:** `scripts/install-agent.sh`, then `scripts/setup-gateway.sh`. You may run `scripts/setup-gateway.sh --check` yourself first to see what is missing. Ask them to paste the output back. Explain any `->` line it printed: each is a `sudo ln`, `mv`, `dnf install` or `gh auth setup-git` that only they can run. Loop until it prints `Gateway ready`. The distro fixes are under "New machine gotchas" below; hand them over one command per code block.

3. **Hand over:** the six webhook sources (the learner needs none; it runs as a Bot, step 9). Point them at doc 01 step 4: Settings → Webhooks → New, one source per template (`delivery-planner`, `delivery-implementer`, `delivery-reviewer`, `delivery-approver`, `delivery-scribe`, `github-worker`), signing required. If they cannot see Settings → Webhooks, it is a Feature Preview that is off on a fresh install: Settings → Developer → Feature Previews → Webhooks. Tell them each token and signing secret is shown once, so they must copy both before closing the dialog. Then `scripts/setup-github.sh OWNER/REPO` in their terminal, pasting each value when prompted (input is hidden; nothing appearing is normal). The prompts come in this order:

   | # | Prompt | From webhook source | Prefix |
   |---|---|---|---|
   | 1, 2 | `KIROCREW_WEBHOOK_TOKEN`, `KIROCREW_WEBHOOK_SIGNING_SECRET` | `delivery-planner` | `kc_whk_`, `kc_whs_` |
   | 3, 4 | `..._TOKEN_IMPLEMENTER`, `..._SIGNING_SECRET_IMPLEMENTER` | `delivery-implementer` | same |
   | 5, 6 | `..._TOKEN_REVIEWER`, `..._SIGNING_SECRET_REVIEWER` | `delivery-reviewer` | same |
   | 7, 8 | `..._TOKEN_SCRIBE`, `..._SIGNING_SECRET_SCRIBE` | `delivery-scribe` | same |
   | 9, 10 | `..._TOKEN_APPROVER`, `..._SIGNING_SECRET_APPROVER` | `delivery-approver` | same |
   | 11, 12 | `..._TOKEN_WORKER`, `..._SIGNING_SECRET_WORKER` | `github-worker` | same |
   | 13, 14 | `..._TOKEN_LEARNER`, `..._SIGNING_SECRET_LEARNER` | press Enter (only for the optional Run workflow backup) | — |

   A lost value cannot be shown again: press Enter to skip it, delete and recreate that source, then re-run the script and press Enter for every value that is already set. Never ask them to paste a secret into the chat.

4. **Do:** `scripts/install-into-repo.sh /path/to/their/clone`. Then run `git -C /path/to/their/clone status --short`. If it prints nothing, the files are already on the default branch (a reinstall on a new machine) and no PR is needed. Otherwise show them the printed commit commands; they open and merge that PR, because the workflow only fires from the default branch. Before they merge, check three things in `.github/workflows/kiro-crew-events.yml`: the gateway port (`KIROCREW_WEBHOOK_URL` if not 5476), `KIRO_GATE_REQUIRE_CI` (set `"false"` if the repo has no CI on pull requests) and `KIRO_APPROVER_MERGE` (leave `"false"` unless the person explicitly wants the approver to merge).

5. **Hand over:** `SERVICE=1 scripts/install-runner.sh OWNER/REPO` (laptop or EC2), or `scripts/install-runner.sh OWNER/REPO` then `nohup ./run.sh > runner.log 2>&1 &` in `~/actions-runner-kirocrew` (container). A runner started with plain `./run.sh` over SSH dies with the session. Before handing it over, run `gh api repos/OWNER/REPO/actions/runners --jq '.runners[] | "\(.name) \(.status)"'`: if an old runner from a previous machine is listed `offline`, pass its name as the third argument (`SERVICE=1 scripts/install-runner.sh OWNER/REPO ~/actions-runner-kirocrew <old-name>`) so the new one replaces it.

6. **Do:** `scripts/preflight.sh OWNER/REPO`. Every line must be PASS. Map each FAIL to the symptom table in `docs/09-lessons-and-troubleshooting.md`.

7. **Ask, then do:** `CLEANUP=1 scripts/smoke-test.sh OWNER/REPO`. It takes 4 to 8 minutes and cleans up after itself. Or help them write a first real issue (doc 02 has the shape: What, Why, Acceptance) and label it `kiro-deliver`.

8. **Hand over (optional):** the Software Factory dashboard app. `REPO=OWNER/REPO scripts/install-app.sh` in their terminal, then a hard reload of the dashboard (Ctrl+Shift+R / Cmd+Shift+R); it appears in the sidebar under Apps. `REPO=` is required: the app has no useful default. Check with `kirocrew app list`. Tell them to leave Settings → Security → "Trust every third-party app" off.

9. **Hand over, then do (optional):** the weekly learner, doc 05 section 5.10. The person installs `delivery-learner`, creates a `factory-learner` Bot and adds the `delivery-learner` abilities to it (dashboard only). You then create its schedule with `cron_add` (`member_id: factory-learner`, message from `templates/learner-schedule-message.md` with their repositories and clone paths), run it once with `cron_trigger`, and report the result. `NO CHANGES` on a quiet week is correct.

## Adding another repository

When the machine already runs the factory for one repository, skip step 2 and the webhook sources in step 3. Follow doc 07, section 7.9:

1. **Ask** for the new destination repository and check it as in step 1 (private, user-owned, CI on pull requests; if it has no CI, offer to add a workflow).
2. **Hand over:** `scripts/setup-github.sh OWNER/REPO2`. The existing six webhook tokens may be reused, or the person may create new sources.
3. **Do:** `scripts/install-into-repo.sh ~/code/REPO2`. `.github/kiro-agents/` is optional; leave it out if the person does not want it. They merge the PR.
4. **Hand over:** `SERVICE=1 scripts/install-runner.sh OWNER/REPO2 ~/actions-runner-REPO2 kirocrew-REPO2`. A unique folder and name are required; the defaults replace the first repository's runner.
5. **Do:** `scripts/preflight.sh OWNER/REPO2`, then a test issue.

If the new repository builds with a program other than `git`, `gh`, `node`, `npm` or `npx`, it needs an auto-approve rule and a `/usr/bin` path (doc 05, section 5.5) before the first label.

## New machine gotchas

Found while moving the factory to a fresh Amazon Linux 2023 (arm64) EC2 instance. Check for each one; do not assume a fresh box is like the last one.

| Symptom | Cause | Fix (hand over) |
|---|---|---|
| `No match for argument: gh` from `dnf` | Amazon Linux does not package the GitHub CLI | `sudo dnf config-manager --add-repo https://cli.github.com/packages/rpm/gh-cli.repo` then `sudo dnf install -y gh` |
| The same `dnf install` also skipped `perl-Digest-SHA` | `dnf` aborts the whole transaction when one package is missing | Re-run after `gh` resolves |
| Only the first of several pasted lines ran | Some terminals run a multi-line paste only up to the first command that prompts or fails | Give one command per code block when sudo or prompts are involved |
| `shasum not found` | It lives in `perl-Digest-SHA` on Amazon Linux | `sudo dnf install -y perl-Digest-SHA` |
| `node -> /usr/local/bin/node shadows the trusted /usr/bin/node` | A Node install in `/usr/local/bin` hides the system one, and the unattended policy trusts only `/usr/bin` | Check `/usr/bin/node --version` first. Amazon Linux ships Node 18 there. If CI needs a newer major, rename the `/usr/local/bin` node/npm/npx links to `*.shadowed` and `sudo ln -sf <node-install>/bin/{node,npm,npx} /usr/bin/`. Moving the shadow alone silently drops you to Node 18 |
| `no credential helper for github.com` | `gh auth login` was run but not `gh auth setup-git`, or `gh` moved | `gh auth setup-git` (re-run after any move of `gh`) |
| Settings → Webhooks is missing | Webhooks is a Feature Preview, off by default | Settings → Developer → Feature Previews → Webhooks |
| Every hop gets HTTP 401 after a move | Webhook sources belong to one gateway; the repo secrets were minted on the old machine | Create six new sources on this machine and re-run `scripts/setup-github.sh` |
| `Libicu's dependencies is missing for Dotnet Core 6.0` from `install-runner.sh` | The Actions runner needs ICU | `sudo dnf install -y libicu`, then re-run `install-runner.sh` (`installdependencies.sh` is not needed) |
| Old runner still listed `offline` | It was registered from the previous machine | Reuse its name as `install-runner.sh`'s third argument; the script passes `--replace` |
| `kirocrew app install` refused from the agent | Only the dashboard owner's own process may install apps | Hand over `scripts/install-app.sh` |

A previous install on another machine leaves the labels, the workflow files on the default branch and the offline runner in GitHub. Reuse them: only the webhook sources, the repository secrets, the gateway rules, the agent templates and the runner process are per machine.

## Before you commit changes to this repository

This repository is meant to be shared. Before committing, check that no personal or account data went in:

```bash
git diff --cached | grep -nE '\b[0-9]{12}\b|kc_wh[ks]_|ghp_|gho_|github_pat_|AKIA|ip-[0-9]+-[0-9]+|[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+'
```

It must print nothing (ignore version numbers it catches). Use `OWNER/REPO`, `~/code/REPO` and `<old-name>` style placeholders in docs, never a real repository name, account id, hostname or IP.

## Rules

- **Secrets.** Never print, log, echo or ask for a webhook token (`kc_whk_...`), signing secret (`kc_whs_...`) or GitHub token. The scripts read them with hidden input for a reason.
- **Prompts.** Do not edit `templates/agent/*.json` in place. Put changes in `templates/agent.local/<name>.json` (git-ignored) and run `scripts/install-agent.sh` (doc 08). Keep the contracts in doc 08 section 8.6; the gate and dispatcher parse them.
- **Scope.** Change only what the person asked for. Do not refactor the scripts, upgrade dependencies or rewrite the docs as a side effect.
- **Tests.** `python3 -m pytest templates/scripts/tests -q` in a venv (doc 06 section 6.1) after any change to `templates/scripts/`. Run `bash -n` on any script you touch. `scripts/setup-gateway.sh --check` and `scripts/preflight.sh` are the integration checks.
- **The unattended policy is the first thing that breaks on a new machine.** A webhook turn has no human to approve a tool call. If an agent run stops with "the tool policy refused", read doc 05 section 5.5 and the symptom table before changing anything; the fix is a rule, a program path or a one-line command, never YOLO mode.
- **Private repos only.** Do not help attach this to a public repository.

## Layout

| Path | What |
|---|---|
| `templates/agent/` | the seven agent templates (prompt, tools, model); installed to `~/.kiro/agents/` |
| `templates/agent.local/` | your overrides, git-ignored |
| `templates/workflows/kiro-crew-events.yml` | one job per label, runs on the user's runner |
| `templates/scripts/dispatch_kiro_event.py` | validates each event, signs and posts the webhook |
| `templates/scripts/kiro_gate.py` | the deterministic merge gate, no model |
| `templates/scripts/tests/` | pytest for both scripts |
| `scripts/` | install, setup, preflight, smoke test (README has the table) |
| `app/software-factory/` | the optional Kiro Crew dashboard app that observes the pipeline (its README covers install and trust) |
| `docs/` | 01 checklist, 02 how it works, 03 reference, 04 GitHub, 05 Kiro Crew, 06 testing, 07 laptop/EC2/container, 08 customizing, 09 troubleshooting |

## When something stalls

Labels are the status. If a label has not moved in 5 minutes: Actions tab (job `queued` means the runner is offline; `failed` has the reason in its log), then the dashboard notification `Webhook: GitHub <repo>` (each agent's report names any refused command), then `~/.kiro/crew/security_events.jsonl` (doc 09, "Reading the evidence yourself"). Do not re-label until you know why it stopped; if a `kiro/issue-N` branch was pushed, it must be deleted before `kiro-approved` is re-applied.

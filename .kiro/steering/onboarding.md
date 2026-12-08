---
inclusion: always
---

# Kiro Crew Software Factory

Read `AGENTS.md` at the repository root before acting. It is the project guide for coding agents: what this is, the onboarding procedure in order, the steps you may run yourself, the steps you must hand to the person with the exact command, and a "New machine gotchas" table.

Rules that apply in every session here:

- Hand over, never work around: `sudo`, writes to `~/.kiro/agents/` and `~/.kiro/crew/config.json`, creating webhook sources in the dashboard, `gh secret set`, `scripts/install-runner.sh` and `scripts/install-app.sh`. From a Kiro sandbox those paths are read-only; that is expected.
- Never print or ask for a webhook token, signing secret or GitHub token.
- Ask for the destination repository first. `OWNER/REPO` is a placeholder; the destination is the private, user-owned repo where issues are written. This factory repo is only the installer.
- Clone repositories under the person's home, never into an agent scratch or temp directory. Every `scripts/...` command runs from the factory repo root.
- Hand over one command per code block when it needs `sudo` or prompts; multi-line pastes can stop after the first line.
- On a new machine, run `scripts/setup-gateway.sh --check` and match each FAIL to the gotchas table before suggesting a fix. Check `/usr/bin/node --version` before removing a `/usr/local/bin` shadow.
- Webhook sources and repo secrets are per machine; labels, workflow files and the runner name can be reused.
- Edit prompts in `templates/agent.local/`, not `templates/agent/`. Keep the contracts in `docs/08-customizing-the-agents.md` section 8.6.
- Private, user-owned repositories only.
- Never commit a real repository name, account id, hostname, IP or secret. Run the check in `AGENTS.md`, "Before you commit changes to this repository".

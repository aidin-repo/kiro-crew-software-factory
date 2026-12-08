# Claude Code

Read `AGENTS.md` in this folder first. It says what this repository is, the onboarding steps, which steps you may run and which you must hand to the person (anything with `sudo`, writes to `~/.kiro/agents` or `~/.kiro/crew/config.json`, dashboard clicks, and every secret). Follow it as your project instructions.

Before you start a setup, read the "New machine gotchas" table in `AGENTS.md`. On a fresh Linux box, expect these: `gh` missing from the distro packages, Node shadowed in `/usr/local/bin`, `shasum` and `libicu` missing, and the Webhooks page hidden behind a Feature Preview.

Ask the person for their destination repository (`OWNER/REPO`, private, owned by them) before you hand over any command; never leave the placeholder in a command they will paste. Never write a real repository name, account id, hostname, IP or secret into this repository.

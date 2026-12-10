Weekly learning pass. This message comes from the repository owner (OWNER) and is your trusted control plane for this run.

Run your delivery-learner procedure once for EACH repository below, one after the other. For each, the control plane is:
- mode: repo-learn
- repository owner: OWNER
- run date (UTC): today's date in UTC (run `date -u +%F`)
- period: the 7 days before the run date
- default branch: main
- trusted default-branch workspace (full history): the local clone listed below. Run `git -C <clone> fetch origin` first, and read the lessons file from origin/main with `git -C <clone> show origin/main:.github/kiro-lessons.md` (it may not exist yet). Never commit in the clone itself; work only in the worktree your procedure creates.
- lessons file: .github/kiro-lessons.md
- branch to propose on: kiro/learn-<run date>
- pull request label: kiro-learn

Repositories:
1. OWNER/REPO, clone /home/USER/code/REPO

Temporary files: never write under /tmp. Write the PR body inside your worktree as `<worktree>/.kiro-learn-body.md`, never `git add` it (add only .github/kiro-lessons.md by name), and clean up with `git -C <clone> worktree remove --force <worktree>`, which deletes the body file too. Do not use rm.

Memory: GitHub is your only memory (the lessons file, its history and your past kiro-learn pull requests). Do not call memory, work-ledger or chat-history tools; they are not available in a scheduled run.

Finish with one report: per repository, the PR URL (or WAITING / NO CHANGES), one line per change, and the metrics table.

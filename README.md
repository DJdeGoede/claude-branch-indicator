# branch-indicator

A Claude Code mod that shows the current git branch in a row above the prompt, so you always know where a commit would land.

- On `main` or `master`: a bold red `⎇ main — create a branch before committing`
- On any other branch: `⎇ <branch>` in green
- With a detached HEAD: `⎇ detached at <sha>` in yellow
- Outside a git repository: nothing

It refreshes when the session starts, after each Bash command Claude runs, at the end of each turn, and every 5 seconds, so a branch switch made in another terminal also shows up.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install branch-indicator --marketplace DJdeGoede/claude-branch-indicator
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session).

From a shell:

```
claude plugin install branch-indicator --marketplace DJdeGoede/claude-branch-indicator
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `DJdeGoede/claude-branch-indicator`, then Add plugin.

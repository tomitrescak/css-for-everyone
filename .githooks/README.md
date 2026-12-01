# Git hooks

`pnpm install` installs the repository's hooks via the `prepare` script. To
install them in an existing checkout, run `node scripts/install-git-hooks.mjs`.
The installer refuses to replace an existing hooks configuration or pre-commit
hook.

The installer records the current Node.js executable in the local Git config,
so the hook also works when a graphical Git client has a limited `PATH`. If
Node.js moves or is upgraded, rerun the installer from a terminal.

Before a commit, the hook increments the version of each indexed level with
staged changes under `public/game/levels/<level-id>/` or
`public/game/examples/<level-id>/`. It updates and stages the applicable
`levels.<locale>.json` indexes and the index URL version in
`app/level-index-version.ts`. Staged index-only changes also bump that URL
version, so browsers request the updated catalog. Unregistered levels are
ignored. A version already changed in the staged index is retained, so retrying a failed commit
does not increment it again.

If an affected index or the URL version file has unstaged changes, the hook
stops rather than staging them. Stage or temporarily remove those changes
before retrying. To bypass hooks for an exceptional commit, use Git's
`--no-verify` option.

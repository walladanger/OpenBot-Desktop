# How this repo follows upstream OpenBot

Upstream ([nightly-labs/openbot](https://github.com/nightly-labs/openbot)) rewrites its git history, so a normal `git merge` from upstream can't work. Instead, each sync rebuilds this repo's files from a fresh copy of upstream:

1. `.fork/sync-upstream.mjs` fetches upstream (`main` unless you pick another ref).
2. It keeps only the paths `.fork/config.json` asks for (`keep` and `remove`, with `removeExcept` for single files to keep).
3. It puts this repo's own files back on top (`own`: `.fork/`, this file, `README.md` and the upstream-sync workflow).
4. `.fork/post-sync.mjs` tidies `package.json` and refreshes `bun.lock`, keeping upstream's pinned versions.
5. `.fork/upstream.json` records the upstream commit and version.

The upstream-sync workflow then runs `bun install` and the `check` command from `.fork/config.json`, commits the result to the `upstream-sync` branch and opens a pull request into `main`. Merge it with **Create a merge commit**.

## Your edits

Keep your own changes on `feat/walladanger-production-edit`, never on `main`. After each sync PR is merged, merge `main` into that branch (`Update-Forks.ps1` does this for you). Upstream's changes then reach your edits as a normal merge.

## When the workflow can't run

GitHub can block scheduled or event-started runs (forks, new repos, owner-only Actions policies). Start it from the Actions tab with **Run workflow**, or run the same thing on your PC:

```
node .fork/sync-upstream.mjs
git commit -m "chore: sync upstream OpenBot"
```

If GitHub refuses to let the workflow open pull requests, turn on **Settings > Actions > General > Allow GitHub Actions to create and approve pull requests**. The workflow uses the default `GITHUB_TOKEN`; it needs no extra secret.

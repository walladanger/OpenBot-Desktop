# OpenBot-Desktop

OpenBot-Desktop. Windows 11 version of the OpenBot app.

This repo is the OpenBot desktop app from [nightly-labs/openbot](https://github.com/nightly-labs/openbot) without the Android app (`apps/mobile`) or its update server (`apps/mobile-updates`). The Android app lives in [OpenBot-Android](https://github.com/walladanger/OpenBot-Android).

## Branches

- `main`: upstream OpenBot without the Android app. Changes only through upstream-sync pull requests.
- `feat/walladanger-production-edit`: your own edits, with `main` merged in.

## Defaults in this fork

> [!WARNING]
> A new agent on Windows starts in Workspace only, and a computer with no saved approval file asks
> before a command (`approvalPolicy: on-request`). Full access is an opt-in in agent settings. An
> agent that already has Full access keeps it and can run with `danger-full-access`.
> Run only agents and tasks you trust, and keep backups.

Replies use the Classic style by default: the answer first, in one or two short paragraphs.

## Keeping up with upstream

See [FORK.md](FORK.md). In short: run the **upstream-sync** workflow from the Actions tab, or `.\Update-Forks.ps1 -Repo OpenBotDesktop` on your PC. Either one opens a pull request into `main`.

## Running it

```
bun install
bun run dev
```

The upstream project's own guide is in `AGENTS.md` and `docs/`.

## Licence

OpenBot is under the PolyForm Noncommercial License 1.0.0 (see `LICENSE` and `NOTICE`). That licence covers this repo too, so it can't be used commercially.

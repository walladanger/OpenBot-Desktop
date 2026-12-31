# OpenBot-Desktop

OpenBot-Desktop. Windows 11 version of the OpenBot app.

This repo is the OpenBot desktop app from [nightly-labs/openbot](https://github.com/nightly-labs/openbot) without the Android app (`apps/mobile`) or its update server (`apps/mobile-updates`). The Android app lives in [OpenBot-Android](https://github.com/walladanger/OpenBot-Android).

## Branches

- `main`: upstream OpenBot without the Android app. Changes only through upstream-sync pull requests.
- `feat/walladanger-production-edit`: your own edits, with `main` merged in.

## Fork production roadmap — Operations Center

The planned four-mode Operations Center preserves OpenBot's local-first assistant role while adding system management, personal assistance, GitHub engineering and orchestration views. [Production specification and detailed tracker](docs/operations/PRODUCTION.md) · [Operations agent profile](docs/operations/AGENT-PROFILE.md). All contributors must read the root [AGENTS.md](AGENTS.md). These gates are planned work, not installed features.

<!-- OPERATIONS-ROADMAP:START -->
- [ ] OPS-001 — Baseline audit and architecture map — READY
- [ ] OPS-010 — Operations policy and four-mode routing — BACKLOG
- [ ] OPS-020 — Native Operations Center and mode navigation — BACKLOG
- [ ] OPS-030 — Local task queue, evidence and recovery — BACKLOG
- [ ] OPS-040 — System health and GPU monitoring — BACKLOG
- [ ] OPS-050 — Personal assistant and routine management — BACKLOG
- [ ] OPS-060 — GitHub engineering and production tracking — BACKLOG
- [ ] OPS-070 — Multi-agent orchestration and model routing — BACKLOG
- [ ] OPS-080 — Trusted permissions, approvals and emergency controls — BACKLOG
- [ ] OPS-090 — Scheduling, summaries and audit history — BACKLOG
- [ ] OPS-100 — Desktop/mobile compatibility and independent QA — BACKLOG
- [ ] OPS-110 — Windows packaging and release readiness — BACKLOG
<!-- OPERATIONS-ROADMAP:END -->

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

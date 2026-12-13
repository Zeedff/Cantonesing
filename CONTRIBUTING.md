# Contributing

CantoneSing is a local-first Cantonese song learning app. Contributions are welcome, especially reproducible bug reports, Jyutping/pronunciation corrections, accessibility fixes, and Android device reports.

## Before you start

- Read [`AGENTS.md`](AGENTS.md) and [`docs/adr/0001-layered-architecture.md`](docs/adr/0001-layered-architecture.md). The layered architecture is enforced by `pnpm check:arch`.
- Read [`docs/STATUS.md`](docs/STATUS.md) for the current milestone.
- For a non-trivial change, open an issue first so the behavior contract can be agreed on.

## Development

```bash
pnpm install
git config core.hooksPath .githooks
pnpm start            # downloads the jyutnet syllable bank on first run
```

- Node 22.20+ and pnpm 11.
- Keep TypeScript on 5.9.x.
- Do not add a backend, accounts, analytics, or upload user recordings.
- New browser capability: port in `src/domain/ports` → adapter in `src/adapters` → wiring in `src/app/createServices.ts` → fake + tests.
- Domain and application code must stay runnable outside a browser.

## Verification

```bash
pnpm verify       # version + typecheck + lint + tests + architecture + build
pnpm check:spec   # OpenSpec strict validation
```

Every bug fix needs a regression test. Do not weaken tests to make them pass.

## Commits

Use conventional commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`). Keep changes small and verifiable. Documentation must be updated in the same commit as the code/UI/behavior change.

## Reporting

- Bugs: use the issue template and include the app version, browser/device, and reproduction steps.
- Security: see [`SECURITY.md`](SECURITY.md). Do not open a public issue for a vulnerability.
- Please do not attach copyrighted lyrics, audio, or screenshots containing them.

# CantoneSing — Agent Contract

This file is the **single source of truth** for how this repository is built and maintained. `CLAUDE.md` imports it; all coding agents must follow it.

## Product

CantoneSing is a local-first Cantonese song learning app. Users paste lyrics, see per-character Jyutping with tone numbers, record/play back their pronunciation line by line, and can hear a standard reference: offline syllable audio per character and optional Azure natural speech per line. A future phase adds pitch comparison. A Capacitor Android shell is scaffolded for mobile packaging; native builds require JDK/Android SDK and device verification.

**Current scope (v0.5):** songs may be created title-only; plain-text lyrics (one line per line) can be entered in the workspace or seeded from an imported LRC, per-character Jyutping, per-line record/playback/re-record/delete, standard pronunciation reference (offline jyutnet + optional Azure), local persistence, responsive browser UI, one user-imported local reference track per song with an optional LRC timeline, full/per-line vocal takes played as a separate layer over that reference, per-line standard pronunciation on the 原曲跟唱 page, and full/per-line takes recorded over that reference. The two practice pages are named 逐句跟读 and 原曲跟唱. The standalone full-recording page and its export UI are retired.

**Non-goals:** online/streaming/DRM audio import, bundled copyrighted songs or lyrics, pitch comparison, accounts/cloud sync, manual pronunciation overrides UI, bulk data export/import.

## Stack and commands

- React 19 + TypeScript 5.9.x + Vite 8 + pnpm.
- No backend. Songs and user recordings stay in the browser (IndexedDB) and are never uploaded. Optional Azure line TTS sends only line text when the user configures a key.
- Package manager: `pnpm`. Do not use npm/yarn to modify dependencies.

| Command | Purpose |
| --- | --- |
| `pnpm start` | One-command start: ensures audio assets, runs Vite, opens the browser |
| `pnpm dev` | Vite dev server at `http://localhost:5173` (no browser open) |
| `pnpm setup:audio` | Download/refresh the jyutnet offline syllable bank |
| `pnpm build` | Typecheck and production build |
| `pnpm test` / `pnpm test:watch` | Vitest |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc -b` |
| `pnpm check:arch` | dependency-cruiser layer guard |
| `pnpm check:spec` | OpenSpec structural validation (active changes) |
| `pnpm verify` | typecheck + lint + test + arch + build; run before every milestone commit |
| `pnpm mobile:sync` | Build web assets and sync the Capacitor Android project |
| `pnpm mobile:apk` | Sync and assemble a debug APK (requires JDK/Android SDK on PATH) |
| `pnpm mobile:open` / `pnpm mobile:run` | Open Android Studio / run on a connected device |

Do not upgrade TypeScript to 7.x: `typescript-eslint` currently supports `<6.1`. TypeScript is pinned to 5.9.x.

## Layered architecture (hard rules)

Dependencies point inward only:

| Layer | May depend on | Must not depend on |
| --- | --- | --- |
| `src/domain` | standard TypeScript only | React/DOM, `idb`, `to-jyutping`, other layers |
| `src/application` | `src/domain` | React/DOM, concrete adapters, third-party runtime libraries |
| `src/adapters` | `src/domain` and its own third-party libraries | `application`, `ui`, `app` |
| `src/ui` | `src/domain` public types/ports, `src/application` | `adapters`, `app`, `idb`, `to-jyutping`, direct browser storage/recording APIs |
| `src/app` | everything | — (composition root only) |

Additional rules:

1. Cross-layer imports go through each layer's `index.ts`; within a layer use relative imports.
2. No reverse dependencies, no cycles.
3. A new browser capability follows: port in `src/domain/ports` → adapter in `src/adapters` → wiring in `src/app/createServices.ts` → fake + tests. Never call browser APIs from components.
4. New third-party libraries belong in the adapter that needs them; UI and use cases must not import them.
5. `domain` and `application` must be runnable outside a browser (pure TypeScript). Audio is `ArrayBuffer`, not `Blob`, in the domain.

See `docs/adr/0001-layered-architecture.md` for rationale.

## Directory map

```text
android/       Capacitor 8 Android shell (generated native source; web assets/build outputs ignored)
capacitor.config.ts  Capacitor app id/webDir/scheme
src/
  domain/       model, pure functions, ports (repository, dictionary, recorder, playback, pitch)
  application/  use cases + DTOs + AppServices interface
  adapters/     IndexedDB, to-jyutping, MediaRecorder, HTMLAudioElement
  ui/           React pages/components/hooks/providers/styles
  app/          composition root (createServices), App, main
  test/         setup + fakes
docs/           DEVELOPMENT_PLAN.md (living plan/status table), STATUS.md, adr/
openspec/       specs + changes (behavior contracts)
```

## Data and persistence

- IndexedDB `cantonesing`, v3 stores: `songs`, `recordings`, `analyses` (empty in v1), `referenceTracks`, `meta`.
- Recordings store encoded audio as `ArrayBuffer` plus `mimeType`, duration, sample rate, channel count. Reconstruct `Blob` only in playback adapter.
- Deleting a song cascades to its recordings, analyses, and reference track. Replacing a recording deletes the old one and its analyses in one transaction.
- A reference track is user-supplied local audio plus optional LRC; one per song, keyed by `songId`, never uploaded and never bundled. LRC alignment is best-effort and never changes the stored lyrics.
- Existing `scope.kind = full` recordings from the retired standalone page remain stored for backward compatibility but are not exposed; the 原曲跟唱 reference take is the current whole-passage path.
- Reference singing takes reuse the `recordings` store: a per-line take is the same `line` recording used by the 逐句跟读 page, and a full take uses `scope.kind = 'reference-full'`. Optional `referenceSync` holds the backing anchor, vocal lead-in skip, and reference version. Takes are never mixed or uploaded.
- Any schema change requires an IndexedDB version bump, migration tests, and an ADR.
- Jyutping data comes from `to-jyutping` (BSD-2-Clause) and Rime-Cantonese (CC BY 4.0). Attribution lives in `NOTICE.md` and the About UI.

## Testing requirements

- `domain`: pure unit tests; no DOM.
- `application`: use cases with in-memory fakes.
- `adapters`: `fake-indexeddb` for storage; mock `getUserMedia`/`MediaRecorder` for audio.
- `ui`: Testing Library, mock `AppServices` only.
- Every bug fix gets a regression test. Do not weaken tests to make them pass.
- `pnpm verify` must pass before a milestone commit.

## Experience polish loop (required)

After every milestone or release, the user exercises the real app before the next feature phase starts. Polish is part of the definition of done, not an optional afterthought.

1. Collect concrete friction from real use: spacing, readability, rhythm, focus, recording flow, copy, or accessibility.
2. Create a `polish-*` OpenSpec change. Use `skip_specs: true` when no behavior contract changes; add spec deltas only when the interaction itself changes.
3. Make the smallest fix that addresses the observation; record the before/after intent in the change's `proposal.md`/`tasks.md`.
4. Verify: `pnpm verify`, component tests, 320px/375px/desktop layout, and the user's visual confirmation in the real browser.
5. Commit, archive the polish change, and add a round to `docs/POLISH.md`. Only then start the next feature phase.

Do not batch unrelated polish with a feature change: keep visual feedback rounds small, reviewable, and reversible.

## OpenSpec workflow

OpenSpec is a CLI + Agent Skills layer; it is not an MCP server or a Claude Code plugin.

- Initialize once with `openspec init --scope project --tools claude`; skills live in `.agents/skills/` and `.claude/skills/`.
- Commands (after restarting Claude Code): `/openspec-explore`, `/openspec-propose`, `/openspec-apply-change`, `/openspec-update-change`, `/openspec-sync-specs`, `/openspec-archive-change`.
- One change per phase: `v1-foundation`, `v1-library-ui`, `v1-lyrics-ui`, `v1-recording`, `v1-release`.
- Before implementation: read the proposal/specs/tasks and confirm the plan. After implementation and `pnpm verify`: archive the change so `openspec/specs/` stays current.
- `openspec validate --strict` checks structure only. It does not enforce architecture; dependency-cruiser and this file do.
- If code and specs disagree, update the spec first, then the code.

## Git and traceability

- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`.
- Commit in small, verifiable increments; do not accumulate large uncommitted changes.
- Every milestone ends with a commit containing the verification result; tag `v0.1.0` after v1 acceptance.
- Git hooks: `.githooks/pre-commit` (lint + arch), `.githooks/pre-push` (test + build). Do not use `--no-verify` except in emergencies.
- Never commit secrets, `.env`, `node_modules`, `dist`, or `.claude/settings.local.json`.
- Commit attribution: `Co-Authored-By: Claude Code <noreply@anthropic.com>`.
- Do not rewrite pushed history or force-push shared branches.

## Documentation follows code (hard rule)

Any code, UI, behavior, or schema change MUST update the related docs in the same commit. Do not leave docs describing an earlier page name, flow, or control.

- Page names, routes, control locations: `docs/UI_MAP.md`
- Current state and verification: `docs/STATUS.md`
- Milestone/status table: `docs/DEVELOPMENT_PLAN.md`
- Behavior contracts: `openspec/specs/` (via a change when behavior changes)
- Architecture/schema decisions: `docs/adr/`
- User-facing behavior: `README.md` and `CHANGELOG.md`

If a change makes any of these stale, update it or explicitly record the doc gap as a blocker before committing.

## Session protocol

At the start of every session:

1. Read this file (and `CLAUDE.md` for Claude-specific rules).
2. Read `docs/STATUS.md` and the active OpenSpec change.
3. Run `git status --short` and `git log --oneline -5`.
4. Do not rely on chat history for architecture or requirements.

At the end of every work session:

1. Update `docs/STATUS.md` (done, next, blockers, verification).
2. Update the execution table in `docs/DEVELOPMENT_PLAN.md`.
3. Run `pnpm verify`; fix failures.
4. Archive the OpenSpec change if complete.
5. Commit with the required attribution.

If the user reports real-use friction, handle it through a `polish-*` change before starting the next feature phase; do not silently fold it into a feature branch.

## Known constraints and risks

- Runtime is Firefox 130 on Ubuntu/Wayland. Verify microphone passthrough in the VM; fall back to a host browser via SSH port forwarding if needed.
- Mobile: Capacitor 8 targets Android; Capacitor 9 requires Node 24. A local JDK 21 + Android SDK 36 + Gradle 8.14.3 toolchain is installed under `~/.local/share/cantonesing-mobile`; a debug APK builds. Device testing still needs a connected device/emulator. See `docs/MOBILE.md`.
- WebM recordings may report `Infinity` duration until metadata tricks; use the recorder timer duration.
- Safari/iOS will record MP4/AAC; always store the actual MIME type.
- Jyutping is lexical (dictionary tone), not tone-sandhi-adjusted; say so in the UI legend and README.
- Standard pronunciation is offline by default (jyutnet syllable bank); optional Azure line TTS sends only line text to Microsoft when the user configures a key. User recordings and reference tracks never leave the device. The dictionary is bundled and lazy-loaded.

## Resources

- `docs/DEVELOPMENT_PLAN.md`: full plan and status table.
- `docs/STATUS.md`: current state.
- `docs/UI_MAP.md`: canonical page and control names used by users and agents.
- `docs/adr/`: decisions (0001 layers, 0002 standard pronunciation, 0003 local reference track).
- `openspec/`: behavior specs.
- `NOTICE.md`: licenses and attribution.

# ADR 0001: Layered (Hexagonal) Architecture

- Status: Accepted
- Date: 2026-12-12

## Context

CantoneSing is expected to evolve through many AI-assisted iterations and later move to mobile. Without enforced boundaries, UI components tend to call browser APIs and storage directly, and the core becomes coupled to React, IndexedDB, and third-party libraries. That makes testing, swapping adapters, and porting expensive.

## Decision

Use hexagonal layering with dependencies pointing inward:

- `domain`: entities, value objects, pure functions, and ports. No React, DOM, IndexedDB, `idb`, or `to-jyutping`.
- `application`: use cases and DTOs. Depends only on domain; no React or concrete adapters.
- `adapters`: implement domain ports using IndexedDB, `to-jyutping`, `MediaRecorder`, and `HTMLAudioElement`.
- `ui`: React pages, components, hooks, and providers. May use domain types/ports and application use cases; must not import concrete adapters.
- `app`: the composition root. The only place that constructs adapters and wires services.

Cross-layer imports go through each layer's `index.ts`. New browser capabilities follow: port → adapter → composition → fake + tests.

## Enforcement

- `dependency-cruiser` (`.dependency-cruiser.cjs`) fails `pnpm check:arch` on reverse dependencies and cycles.
- ESLint `no-restricted-imports` prevents domain/application/ui from importing third-party libraries they must not use.
- `pnpm verify` runs typecheck, lint, tests, architecture checks, and build.
- `AGENTS.md` and this ADR are the human-readable contract.

## Consequences

- More small files and explicit interfaces; slightly slower initial development.
- Domain and use cases are testable without a browser.
- Replacing IndexedDB with Capacitor storage, or MediaRecorder with an AudioWorklet implementation, requires only a new adapter and composition change.
- The UI cannot bypass the application layer for persistence, which keeps business rules in one place.

## Alternatives considered

- Feature-folder architecture without layers: faster initially, but no enforceable boundary.
- Zustand/Redux-based global state with direct storage calls: unnecessary for v1 and harder to port.
- Monorepo packages now: deferred; the current single package is already structured so `domain`/`application` can be extracted later.

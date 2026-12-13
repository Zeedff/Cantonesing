# ADR 0005: Shared Route Layout for Reference Playback

- Status: Accepted
- Date: 2026-12-13

## Context

The 原曲跟唱 page owned its original-track player. Switching to 逐句跟读 unmounted the page and stopped playback, even after workspace data was cached. Users expect the imported backing track to keep playing while they switch practice modes.

## Decision

- Nest both practice modes under `/songs/:songId` in a `SongWorkspaceLayout` route. The layout stays mounted while the child mode swaps.
- The layout owns the current `ReferenceTrack` and a `useReferencePlayback` controller.
- Add a dedicated `services.referencePlayback` adapter lane. 原曲跟唱 uses it; 逐句跟读 keeps `services.playback` for line recordings and standard readings. This prevents the two controllers from overwriting each other's clip/state.
- When the route is 逐句跟读 and the shared player is loading/playing/paused, render a fixed compact background player (play/pause, elapsed/total, stop) and reserve space with `--workspace-mini-height`.
- Starting study line playback, standard playback, recording, or clearing stops the shared reference first. 原曲跟唱's existing `stopAllPlayback` also stops it.
- Recording/take playback stays page-local; only the original reference player is shared.

## Consequences

- Reference playback and its position survive mode switches; leaving the song unmounts the layout and stops it.
- The study/dock audio lanes are isolated and can be coordinated by explicit stop calls.
- A second audio element is held for the reference track; object URLs are released by the existing adapter lifecycle.
- 逐句跟读 gains a small bottom background player only when reference audio is active.

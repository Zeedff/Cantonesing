# Design

## Cache shape

```ts
interface WorkspaceCacheEntry {
  songId: Id
  view?: StudyView
  track?: ReferenceTrack
  trackKnown: boolean
}
```

- One current song only; loading another song replaces the entry, preventing unbounded audio memory.
- `trackKnown` distinguishes "known no reference track" from "not loaded yet".
- Cache lives in a UI module (`src/ui/state`) and is cleared in test setup.

## Load behavior

- Study: if cached and no explicit reload, render immediately and skip `getStudyView`.
- Reference: if cached view + track state known (including known null), render immediately and skip both reads. If view cached but track unknown, fetch only the track.
- First visit, explicit reload, saves, clears, and deletions fetch and update the cache.
- Library deletion clears the matching cache entry.

## Out of scope

- Lifting header/dock/player to a shared layout and keeping playback across tabs. That requires a shared playback controller and is a subsequent step.

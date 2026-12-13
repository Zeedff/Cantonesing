# Design

## Layout boundary

Nest both mode pages under one route:

```tsx
<Route path="/songs/:songId" element={<SongWorkspaceLayout />}>
  <Route index element={<SongPage />} />
  <Route path="reference" element={<ReferenceTrackPage />} />
</Route>
```

The layout stays mounted across the two child routes. It owns the current `ReferenceTrack` and `useReferencePlayback` controller.

## Dedicated playback lane

Add `services.referencePlayback` (a second `AudioPlayback` adapter). The original track uses it; 逐句跟读 line/standard playback keeps `services.playback`. This prevents the shared reference state from being overwritten by line clips.

Study actions call `stopReference()` before recording, standard playback, or line playback. Reference take/standard playback already stops the shared reference through its local `stopAllPlayback`.

## Background player

When the route is not `/reference` and the shared player is loading/playing/paused, render a fixed compact bar with play/pause, elapsed/total time, and stop. Set `--workspace-mini-height` on the layout wrapper so the study main reserves space. The full dock remains in 原曲跟唱.

## Track ownership

The reference page still loads/reloads/caches the track. It writes the result into layout context. The layout initializes from `getCachedReferenceTrack` and keeps it when the child unmounts. Leaving the song unmounts the layout and stops playback.

## Out of scope

Take playback/recording is still page-local and stops when leaving 原曲跟唱.

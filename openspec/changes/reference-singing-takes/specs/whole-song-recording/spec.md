# Spec Delta

## REMOVED Requirements

### Requirement: Full recording has a dedicated screen

**Reason**: The standalone “整段录制” screen is retired; whole-passage singing now happens on the reference page with the original playing.

**Migration**: Use “跟原曲” → “录制整段” to record a full take with backing and two-layer replay.

### Requirement: Record one full passage per song

**Reason**: Replaced by the reference full take, which records while the imported reference plays and stores sync metadata.

**Migration**: Record the full passage from the reference page; the take is stored as `reference-full` and replaces the previous reference full take.

### Requirement: Full-passage recordings persist and play back

**Reason**: The standalone page and its playback controls are no longer exposed.

**Migration**: Existing `scope=full` recordings remain in IndexedDB but are not shown; new whole-passage takes use the reference page.

### Requirement: Full recording has a duration limit

**Reason**: The standalone recorder is retired; the reference full take has its own 5-minute cap.

**Migration**: Record from the reference page; the reference take stops at 5 minutes.

### Requirement: Full recording does not change line progress

**Reason**: The standalone feature is retired; the reference full take likewise does not count toward line progress.

**Migration**: No action; line progress is unaffected.

### Requirement: Full recording shares the single recorder and player

**Reason**: Recorder/player coordination moves to the reference page and its reference full take.

**Migration**: Use the reference page, where recording, original playback, takes, and standard reading remain mutually exclusive.

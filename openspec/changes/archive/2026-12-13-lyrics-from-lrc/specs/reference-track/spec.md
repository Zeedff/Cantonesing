# Spec Delta

## ADDED Requirements

### Requirement: LRC seeds lyrics when the song has none

When importing an LRC into a song with zero lyric lines, the system SHALL use the parsed LRC text as the song's lyric lines, persist the song, and align every parsed LRC line to a new lyric line with timings. When the song already has lyrics, the system SHALL preserve them and keep the existing non-destructive alignment.

#### Scenario: Import LRC into an empty song

- **WHEN** a title-only song imports audio with a valid LRC
- **THEN** the song gains the LRC text as lyric lines and the reference track has aligned timings

#### Scenario: Import LRC into a song with lyrics

- **WHEN** a song with existing lyrics imports an LRC
- **THEN** the existing lyrics remain unchanged and alignment is best-effort

# Spec Delta

## REMOVED Requirements

### Requirement: Whole-song recording is clearly deferred

**Reason**: The standalone full-recording entry is replaced by the “跟原曲” reference page and its synced full take.

**Migration**: Use the “跟原曲” entry to record a full take while the imported original plays.

## MODIFIED Requirements

### Requirement: Reference-track entry is visible on the study page

The study page SHALL show the “跟原曲” entry as the single whole-passage entry, SHALL indicate whether a reference track is already imported, and SHALL open the dedicated reference page without loading the audio bytes.

#### Scenario: No reference track

- **WHEN** the user opens a song with no reference track
- **THEN** a “跟原曲” card marked “未导入” links to the reference page

#### Scenario: Existing reference track

- **WHEN** the song has an imported reference track
- **THEN** the entry is marked “已导入” and still opens the same page

#### Scenario: No standalone full-recording entry

- **WHEN** the user opens a song
- **THEN** no “整段录制” card or `/full-recording` route is offered

## ADDED Requirements

### Requirement: All recordings can be cleared for the current song

At the top of the page, before the lyrics, the study page SHALL offer one confirmed bulk action that deletes all recordings and analyses for the current song, SHALL preserve the song, lyrics, and reference track, and SHALL reset recording progress.

#### Scenario: Clear a song with line and full takes

- **WHEN** the user confirms “清除本歌全部录音”
- **THEN** all line recordings, reference full takes, legacy full recordings, and their analyses are removed, while the song and reference audio remain

#### Scenario: Nothing to clear

- **WHEN** the song has no recordings
- **THEN** the clear action is disabled

### Requirement: Standard line control sits before the lyric text

On each study line, the standard-pronunciation control SHALL be on the same row immediately before the lyric text, and SHALL remain disabled while that line is recording.

#### Scenario: Standard control and lyrics

- **WHEN** the user views a lyric line
- **THEN** the standard-reading button appears before the lyric text on that row, with the remaining controls below the lyrics

### Requirement: Recording leads the line action row

Below each lyric line, the record/re-record/stop control SHALL be the first (leftmost) action button, followed by playback, duration, and delete.

#### Scenario: Review line actions

- **WHEN** the user views a line with an existing recording
- **THEN** the “重录” control appears before the playback, duration, and delete controls, with its center aligned to the standard-reading button above

#### Scenario: Shift the action group

- **WHEN** the standard-reading button moves with the lyric inset
- **THEN** the whole action row shifts left with unchanged gaps between its controls, keeping the record button centered under the standard button

# lyrics-study-view Specification

## Purpose

在逐句跟读页把每一句歌词渲染成可读的逐字粤拼标注，并展示录音进度、声调说明和原曲跟唱入口，让学习者能边看边练。

## Requirements

### Requirement: Study view loads song and progress

The study page SHALL load the song, its annotated lines, existing recordings, and progress counts; a load failure SHALL show a retry path.

#### Scenario: Open a song

- **WHEN** the user opens a song with two lines
- **THEN** the page shows the title, “已录 0 / 2 句”, and both lyric lines

#### Scenario: Unknown or failed song

- **WHEN** the song cannot be loaded
- **THEN** an error banner offers retry and the user can return to the library

### Requirement: Per-character ruby annotations

Each Han character SHALL render with its Jyutping reading above it; punctuation, Latin letters, and digits SHALL render without ruby.

#### Scenario: Mixed lyric line

- **WHEN** a line contains Han characters, punctuation, and Latin letters
- **THEN** only the Han characters have ruby annotations

### Requirement: Tone numbers and colors are redundant cues

The annotation SHALL keep the tone digit visible and MAY color only that digit; color SHALL NOT be the only way to know the tone.

#### Scenario: Tone five

- **WHEN** a reading is `nei5`
- **THEN** the rendered annotation shows `5` and applies the tone-five color to the digit

### Requirement: Unknown characters are explicit

A Han character with no dictionary reading SHALL remain visible and show an unknown marker instead of crashing.

#### Scenario: Character missing from the dictionary

- **WHEN** a line contains an unsupported character
- **THEN** the character is visible with a “?” annotation

### Requirement: Tone legend explains the system

The page SHALL provide a collapsible six-tone legend using LSHK tone numbers and note that readings are lexical, not sandhi-adjusted.

#### Scenario: Open the legend

- **WHEN** the user expands “六声调图例”
- **THEN** six tone rows with examples and the lexical-tone disclaimer are visible

### Requirement: Reference-track entry is visible on the study page

The 逐句跟读 page SHALL show the “原曲跟唱” entry as the single whole-passage entry, SHALL indicate whether a reference track is already imported, and SHALL open the dedicated 原曲跟唱 page without loading the audio bytes.

#### Scenario: No reference track

- **WHEN** the user opens a song with no reference track
- **THEN** a “原曲跟唱” card marked “未导入” links to the reference page

#### Scenario: Existing reference track

- **WHEN** the song has an imported reference track
- **THEN** the “原曲跟唱” entry is marked “已导入” and still opens the same page

#### Scenario: No standalone full-recording entry

- **WHEN** the user opens a song
- **THEN** no “整段录制” card or `/full-recording` route is offered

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

### Requirement: Study page is named 逐句跟读

The study page SHALL display “逐句跟读” as its page label and SHALL include it in the document title while preserving the song title as the primary heading.

#### Scenario: Open the study page

- **WHEN** the user opens a song from the library
- **THEN** the header shows “逐句跟读” with the song title and the page title includes both

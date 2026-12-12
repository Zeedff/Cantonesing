# lyrics-study-view Specification

## Purpose

在学习页把每一句歌词渲染成可读的逐字粤拼标注，并展示录音进度、声调说明和未来整段录制的入口，让学习者能边看边练。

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

### Requirement: Whole-song recording is clearly deferred

The page SHALL provide an entry to a dedicated full-passage recording screen instead of embedding recorder controls at the bottom of the study page.

#### Scenario: Inspect the placeholder

- **WHEN** the user reaches the bottom of the study page
- **THEN** a “整段录制” entry card is visible above the lyric lines and opens the dedicated recording screen

### Requirement: Reference-track entry is visible on the study page

The study page SHALL show a “跟原曲” entry next to the full-passage entry, SHALL indicate whether a reference track is already imported, and SHALL open the dedicated reference page without loading the audio bytes.

#### Scenario: No reference track

- **WHEN** the user opens a song with no reference track
- **THEN** a “跟原曲” card marked “未导入” links to the reference page

#### Scenario: Existing reference track

- **WHEN** the song has an imported reference track
- **THEN** the entry is marked “已导入” and still opens the same page


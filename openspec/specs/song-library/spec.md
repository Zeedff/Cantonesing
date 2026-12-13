# song-library Specification

## Purpose

提供创建、列出、删除歌曲以及组装歌词学习视图的应用行为，让 UI 与录音功能只依赖稳定的用例接口。该能力不直接渲染界面，但为歌曲库和逐句跟读页提供稳定的输入输出与错误语义。

## Requirements

### Requirement: Create a song from a title and lyrics

The system SHALL require a non-blank title and accept optional plain-text lyrics. When lyrics are present it SHALL parse them into lines, assign IDs and timestamps through injected services, and persist the song; when lyrics are absent it SHALL persist an empty lyric list and empty lyrics text.

#### Scenario: Create a valid song

- **WHEN** the user supplies the title `喜帖街` and two non-blank lyric lines
- **THEN** a song is created with those two lines, a stable ID, creation/update timestamps, and the original lyrics text

#### Scenario: Create title only

- **WHEN** the user supplies a non-blank title and no lyrics
- **THEN** a song is persisted with zero lyric lines and can be opened in the workspace

#### Scenario: Reject missing title

- **WHEN** the title is empty or whitespace-only
- **THEN** creation fails with a validation error and nothing is persisted

### Requirement: List song summaries

The system SHALL list songs with their title, total line count, recorded line count, and update time, without loading audio bytes unless needed.

#### Scenario: Summary counts recorded lines

- **WHEN** a song has three lyric lines and one saved line recording
- **THEN** its summary reports three total lines and one recorded line

### Requirement: Delete a song

The system SHALL delete a song by ID and rely on the repository to cascade its recordings and analyses.

#### Scenario: Delete an existing song

- **WHEN** the user deletes a song that exists
- **THEN** the song no longer appears in the library and its recordings are removed

### Requirement: Build a study view

The system SHALL return a study view containing the song, its annotated lines, the existing line recordings, and progress counts; a missing song SHALL produce a typed not-found error.

#### Scenario: Study view for an annotated song

- **WHEN** the study view is requested for a song with two lines
- **THEN** both lines include per-character Jyutping annotations and the view reports how many lines have recordings

#### Scenario: Missing song

- **WHEN** the study view is requested for an unknown song ID
- **THEN** the caller receives a not-found error rather than an empty success

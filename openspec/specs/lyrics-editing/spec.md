# lyrics-editing Specification

## Purpose

让用户在没有歌词或需要更正歌词时，在学习工作区手动录入或编辑歌词，并保持已有参考音时间轴尽可能可用。

## Requirements

### Requirement: Empty songs can be given lyrics

A song created without lyrics SHALL expose a manual lyrics entry action in 逐句跟读 and SHALL save non-empty plain-text lyrics as ordered lyric lines.

#### Scenario: Add lyrics to a title-only song

- **WHEN** the user enters two lines of lyrics and saves
- **THEN** the study page shows those two lines with Jyutping annotation

### Requirement: Existing lyrics can be edited

The workspace SHALL expose an edit-lyrics action; saving SHALL replace the song's lines and, if an LRC reference track exists, re-align its timings to the new lines.

#### Scenario: Edit after LRC import

- **WHEN** the user edits the lyrics of a song that has an LRC track
- **THEN** the new lyrics are stored and the reference timings are recalculated

#### Scenario: Recordings exist

- **WHEN** the song already has recordings and the user opens the lyrics editor
- **THEN** the editor warns that changing lyrics may detach existing line recordings

### Requirement: Empty lyric submissions are rejected

The lyrics editor SHALL reject empty or whitespace-only submissions with a readable validation message and keep the previous lyrics.

#### Scenario: Empty edit

- **WHEN** the user clears all lyrics and saves
- **THEN** an error is shown and the song is unchanged

# whole-song-recording Specification

## Purpose

让用户对整首或整段歌词录下自己的完整演唱/朗读，并在本地回放、重录或删除，作为逐句练习之外的整段参考。

## Requirements

### Requirement: Full recording has a dedicated screen

The system SHALL provide a dedicated full-recording screen reachable from the study page, with sticky recording controls and all lyric lines visible below for reference.

#### Scenario: Enter and use the full recording screen

- **WHEN** the user opens “整段录制” from the study page
- **THEN** a dedicated screen shows the recorder controls and every lyric line, and the controls remain reachable while the lyrics scroll

### Requirement: Record one full passage per song

The system SHALL let the user start and stop a full-passage recording for a song, show elapsed time and microphone level while recording, and keep only the latest full-passage take.

#### Scenario: Record a full passage

- **WHEN** the user presses “开始整段录音”
- **THEN** recording starts with a timer and level meter; pressing stop saves the take for that song

#### Scenario: Re-record replaces the old take

- **WHEN** a full-passage recording already exists and the user confirms re-recording
- **THEN** the new take replaces the old one after stopping

#### Scenario: Delete a full passage

- **WHEN** the user confirms deletion of the full-passage recording
- **THEN** it is removed from local storage and the section returns to the start state

### Requirement: Full-passage recordings persist and play back

A saved full-passage recording SHALL be playable through the shared audio player and SHALL survive a page reload.

#### Scenario: Reload after recording

- **WHEN** the user records a full passage, reloads, and reopens the song
- **THEN** the full recording is still available and playable

### Requirement: Full recording has a duration limit

A full-passage recording SHALL stop automatically at 5 minutes and still be saved.

#### Scenario: Reach the limit

- **WHEN** the recording reaches 5 minutes
- **THEN** it stops automatically and the take is persisted

### Requirement: Full recording does not change line progress

A full-passage recording SHALL NOT count toward the line-recording progress shown in the library or study header.

#### Scenario: Only a full recording exists

- **WHEN** a song has one full-passage recording and no line recordings
- **THEN** the progress still reports 0 recorded lines

### Requirement: Full recording shares the single recorder and player

The app SHALL prevent a full recording from starting while another recording is active, and SHALL stop standard pronunciation or user playback before starting a full recording.

#### Scenario: Line and full recording are mutually exclusive

- **WHEN** a line is recording
- **THEN** the full-passage record control is disabled, and vice versa

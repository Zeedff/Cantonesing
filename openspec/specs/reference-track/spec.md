# reference-track Specification

## Purpose

让用户从本机导入自己有权使用的原曲或伴奏，可选附带 LRC 时间轴，在独立页面播放、拖动进度、逐句高亮与跳转；文件只保存在本机，应用不提供任何在线来源。

## Requirements

### Requirement: Users can import a local reference track

The system SHALL let the user pick a local audio file for a song, SHALL require audio and SHALL accept an optional LRC file. It SHALL reject non-audio files, empty files, audio over 100 MB, and LRC over 2 MB with a readable message.

#### Scenario: Import audio only

- **WHEN** the user selects an audio file and saves without an LRC
- **THEN** the song has a playable reference track and the page states that no LRC timeline is available

#### Scenario: Import audio with LRC

- **WHEN** the user selects both an audio file and a valid LRC
- **THEN** the reference track stores the LRC text and aligned line timings

#### Scenario: Reject an unsupported file

- **WHEN** the user selects a non-audio file, an empty file, or a file over the size limit
- **THEN** nothing is saved and the page explains why

### Requirement: Reference audio and LRC stay local

The system SHALL store the audio bytes and LRC text in IndexedDB on the device and SHALL NOT upload them, fetch a URL, or offer streaming, DRM, or a bundled copyrighted track.

#### Scenario: Local-only persistence

- **WHEN** a reference track is imported and the page is reloaded
- **THEN** the same audio and timeline are available without any network request for the media

#### Scenario: Copyright disclosure

- **WHEN** the user opens the import panel
- **THEN** the page asks them to import only content they may use and states that the app neither distributes nor uploads it

### Requirement: LRC parsing and alignment are best-effort and non-destructive

The system SHALL parse standard LRC timestamps, multiple tags per line, BOM/CRLF, `offset`, and enhanced word tags; it SHALL align by normalized lyric text, consume repeated lyrics in order, and fall back to ordinal alignment only when both sides have equal line counts. It SHALL keep the original lyrics unchanged and report how many LRC lines could not be matched.

#### Scenario: Offset and duplicate lines

- **WHEN** an LRC applies a positive offset and repeats a lyric line
- **THEN** timestamps shift earlier and each repeated line consumes the next matching lyric line

#### Scenario: Translation or mismatched lines

- **WHEN** the LRC contains a line that does not match any lyric
- **THEN** that line produces no timing, the original lyrics remain visible, and the page reports the unmatched count

### Requirement: Reference playback supports play, pause, seek, and progress

The system SHALL play the imported audio with one shared player, SHALL expose play/pause, seek, current time, and duration, and SHALL stop when leaving the page or when another audio source starts.

#### Scenario: Play and pause

- **WHEN** the user presses play on the reference page
- **THEN** the audio plays and the button changes to pause; pressing it again pauses at the current position

#### Scenario: Seek

- **WHEN** the user drags the progress control or clicks an aligned lyric line
- **THEN** playback position moves to that time and current time updates

#### Scenario: Seek before the first play

- **WHEN** the page has preloaded the audio metadata and the user clicks an aligned line before pressing play
- **THEN** the position moves to that line and pressing play starts from there

#### Scenario: Seek after the track ends

- **WHEN** playback reaches the end and the user seeks to an earlier time
- **THEN** pressing play resumes from the sought position rather than restarting at zero

#### Scenario: Leave the page

- **WHEN** the user navigates away while reference audio is playing
- **THEN** playback stops

### Requirement: Aligned lyrics highlight and follow the audio

For lines with timings, the system SHALL mark the active line from the current time, SHALL update it as playback progresses, and SHALL scroll it into view when the active line changes unless the user has recently scrolled manually. It SHALL respect reduced-motion preferences.

#### Scenario: Active line changes

- **WHEN** playback crosses a line's start time
- **THEN** that line becomes the active line and is scrolled into view

#### Scenario: No LRC

- **WHEN** the reference track has no LRC
- **THEN** the full lyrics remain visible and the page states that no line highlighting is available

#### Scenario: Manual scrolling

- **WHEN** the user scrolls the lyrics manually
- **THEN** automatic scrolling does not fight the user until playback or a seek is requested again

### Requirement: One track per song and removal is confirmed

The system SHALL keep at most one reference track per song; importing another SHALL replace the previous audio and timeline. Removing it SHALL require confirmation and SHALL NOT delete user recordings.

#### Scenario: Replace a track

- **WHEN** the user imports a new audio file for a song that already has one
- **THEN** the new file and timeline replace the old reference track

#### Scenario: Remove a track

- **WHEN** the user confirms removal
- **THEN** the reference audio and LRC are deleted locally while line and full recordings remain

### Requirement: Follow-along page is named 原曲跟唱

The workspace SHALL keep the song title as its heading and SHALL select 原曲跟唱 through a visible mode tab. The document title SHALL include 原曲跟唱 while in this mode.

#### Scenario: Open the follow-along page

- **WHEN** the user switches to 原曲跟唱
- **THEN** the workspace remains on the same song, the 原曲跟唱 tab is active, and the player follows below the shared header

### Requirement: Follow-along page is a direct peer from the library

The 原曲跟唱 mode SHALL be reachable from the song workspace tabs, SHALL keep its own import panel when no reference track exists, and SHALL return to the song library from its back and leave controls.

#### Scenario: Enter from the song card

- **WHEN** the user chooses “进入练习” and then the 原曲跟唱 tab
- **THEN** the 原曲跟唱 content opens directly with its import panel or player

#### Scenario: Return to the library

- **WHEN** the user presses the page back control
- **THEN** the app returns to the song library

### Requirement: LRC seeds lyrics when the song has none

When importing an LRC into a song with zero lyric lines, the system SHALL use the parsed LRC text as the song's lyric lines, persist the song, and align every parsed LRC line to a new lyric line with timings. When the song already has lyrics, the system SHALL preserve them and keep the existing non-destructive alignment.

#### Scenario: Import LRC into an empty song

- **WHEN** a title-only song imports audio with a valid LRC
- **THEN** the song gains the LRC text as lyric lines and the reference track has aligned timings

#### Scenario: Import LRC into a song with lyrics

- **WHEN** a song with existing lyrics imports an LRC
- **THEN** the existing lyrics remain unchanged and alignment is best-effort

### Requirement: Choose local files in the iOS app before type validation

The iOS app SHALL allow choosing local files for both reference audio and optional LRC without restricting the system picker by file type. It SHALL validate the selection locally and retain the existing import limits.

#### Scenario: Select supported files without reliable type metadata
- **WHEN** a user picks an MP3 or M4A and a timestamped LRC with missing or generic binary MIME types
- **THEN** the iOS app accepts the files for import and can save the reference track and timeline

#### Scenario: Wrong file or cancellation
- **WHEN** the user chooses an unrelated file for either slot or cancels the picker
- **THEN** the current selection stays intact and a wrong file produces a readable message

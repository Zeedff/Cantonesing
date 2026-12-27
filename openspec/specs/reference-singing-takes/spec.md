# reference-singing-takes Specification

## Purpose

让用户在原声播放时录下整段或逐句人声，并在回放时把人声与原声作为两条可独立控制的轨道，既能带原声跟唱，也能静音原声只听自己的声音。

## Requirements

### Requirement: Record a full take over the reference track

The system SHALL let the user start a full vocal take from the current reference position, play the reference as backing while recording, stop manually or at 5 minutes, and keep at most one full take per song.

#### Scenario: Record from the current position

- **WHEN** the user seeks to a position, presses record, and sings while the reference plays
- **THEN** the microphone is recorded, the take stores that reference position, and stopping saves it locally

#### Scenario: Replace the full take

- **WHEN** a full take already exists and the user records again after confirmation
- **THEN** the new take replaces the previous one and line recordings are unaffected

### Requirement: Record a line take that is shared with the study page

For a timed lyric line, the system SHALL record up to 60 seconds while the reference plays from that line, and SHALL save the result as the song's line recording so the study page and reference page use the same clip.

#### Scenario: Record a line over the reference

- **WHEN** the user records a timed line from the reference page
- **THEN** the clip replaces that line's existing recording and is available for normal line playback

#### Scenario: Existing line recording

- **WHEN** the line already has a recording from the study page and the user plays it with the reference
- **THEN** it is aligned to the current line start even if it has no stored sync metadata

### Requirement: Replay voice and backing as adjustable layers

The system SHALL play a take's vocal and the reference backing on a shared timeline, SHALL provide independent backing volume and mute, and SHALL continue playing the vocal when backing is muted.

#### Scenario: Backing muted

- **WHEN** the user mutes the backing during take playback
- **THEN** only the vocal is audible while the take timeline keeps advancing

#### Scenario: Volume balance

- **WHEN** the user lowers backing volume to 30%
- **THEN** subsequent layered playback uses 30% backing and full vocal volume

#### Scenario: Seek a take

- **WHEN** the user seeks within a full or line take
- **THEN** both vocal and backing move to the corresponding position

### Requirement: Recording preserves alignment without re-encoding

The system SHALL store a reference anchor and a lead-in skip for each reference-recorded take, and SHALL use them to align playback and to skip microphone/startup delay.

#### Scenario: Microphone startup delay

- **WHEN** recording starts before the reference audio begins
- **THEN** playback skips the recorded lead-in and starts the vocal at the reference anchor

#### Scenario: Changed reference

- **WHEN** the reference audio or its timeline is replaced after a take was recorded
- **THEN** the take is retained and the page warns that it may be out of sync

### Requirement: Per-line reference playback

For every timed line, the system SHALL offer playback of that line's reference segment and SHALL stop the segment at the line end or a bounded fallback when the track end is unknown.

#### Scenario: Play one line's original

- **WHEN** the user presses the line's original-audio action
- **THEN** only that timed segment plays and it stops at the segment end

#### Scenario: Play a line take with the original

- **WHEN** the line has a recording and the user presses its sing-along action
- **THEN** the line vocal and reference segment play together, with backing volume and mute controls

### Requirement: One active audio source and safe leaving

Only one of reference playback, line-segment playback, layered take playback, or recording SHALL be active at a time. Leaving while recording SHALL require confirmation and SHALL discard the unfinished take.

#### Scenario: Start recording during playback

- **WHEN** the user starts a full or line recording while any playback is active
- **THEN** the previous playback stops before the microphone and backing start

#### Scenario: Leave during recording

- **WHEN** the user navigates back while recording
- **THEN** a confirmation appears and confirming discards the take

### Requirement: Recordings can be cleared from the follow-along page

The workspace more menu SHALL offer the same confirmed per-song clear action as the 逐句跟读 mode, SHALL delete all line and take recordings plus analyses, and SHALL preserve the song, lyrics, reference audio, and LRC.

#### Scenario: Clear from the follow-along page

- **WHEN** the user confirms the clear action from the 原曲跟唱 workspace menu
- **THEN** all line/full/reference takes are removed, the reference track remains, and the take bar returns to its empty state

### Requirement: Standard pronunciation is available while following

For every lyric line, the system SHALL offer standard pronunciation playback using the current pronunciation settings, SHALL allow it without a reference track or LRC, and SHALL stop it when reference playback, a take, or recording starts.

#### Scenario: Standard reading without a reference track

- **WHEN** the user opens the reference page before importing audio and presses a line's standard-reading action
- **THEN** the standard clip plays without changing any original-music position

#### Scenario: Switch from standard reading to the original

- **WHEN** standard reading is playing and the user starts the original music or a take
- **THEN** standard reading stops and only the requested music source plays

### Requirement: Recording stays local and headphone use is advised

Reference-recorded vocals SHALL stay in IndexedDB and SHALL NOT be uploaded. The page SHALL explain that speakers may bleed the backing into the microphone and that headphones are recommended.

#### Scenario: Recording disclosure

- **WHEN** the user opens the take recording control
- **THEN** the page states that recordings stay local and recommends headphones

### Requirement: Per-character standard reading is available in 原曲跟唱

For every Han character with a Jyutping reading, the 原曲跟唱 lyric view SHALL let the user tap that character to play its standard pronunciation, using the current pronunciation settings, without requiring an LRC or reference track.

#### Scenario: Tap a character

- **WHEN** the user taps a character in 原曲跟唱
- **THEN** that character's standard reading plays and other audio stops

#### Scenario: Line seek remains available

- **WHEN** the user taps the line timestamp
- **THEN** the original audio seeks to that line's start

### Requirement: Reference playback survives a practice-mode switch

The original reference track SHALL keep playing when the user switches from 原曲跟唱 to 逐句跟读, and the study view SHALL expose a compact background player for that audio. Starting a study line recording or standard reading SHALL stop the reference audio first.

#### Scenario: Switch while the reference is playing

- **WHEN** the original reference audio is playing and the user selects 逐句跟读
- **THEN** the reference audio keeps playing and a background player is visible

#### Scenario: Start study audio

- **WHEN** the reference audio is playing and the user plays or records a study line
- **THEN** the reference audio stops before the study audio starts

### Requirement: Center iOS vocals independently of reference volume
The iOS app SHALL route recorded vocals equally to both headphone channels on playback and SHALL apply the reference volume independently without rewriting stored clips.

#### Scenario: Existing recording with one silent channel
- **WHEN** the user plays an existing vocal with signal on only one side in line practice or a singing take
- **THEN** both headphone channels carry the vocal

#### Scenario: Adjust the reference during playback
- **WHEN** the user moves the reference slider from 100% to 30%, then 0% and back during a line or full take
- **THEN** the reference level changes immediately, mutes at zero and returns without restarting playback or changing the vocal level or reference stereo balance

#### Scenario: Replay after switching takes
- **WHEN** a user stops playback or switches takes while the app is preparing a two-channel vocal
- **THEN** the previous vocal stays stopped and the original recording remains unchanged

#### Scenario: Restore stereo backing on iPhone
- **WHEN** the user restores a muted reference to 100% and pauses, resumes or seeks the vocal
- **THEN** the reference is audible at the corresponding position, with no duplicate or lingering playback after stopping

# line-recording Specification

## Purpose

让用户针对某一句歌词录制自己的发音，回放、重录或删除，并在权限失败、设备不可用或超时时得到清楚反馈，所有音频仅保存在本机。

## Requirements

### Requirement: Record one line at a time

The app SHALL allow one active recording at a time; while a line is recording, other record controls SHALL be disabled and any playback SHALL stop.

#### Scenario: Start recording while another line exists

- **WHEN** the user starts recording line one
- **THEN** other lines cannot start recording until it stops

### Requirement: Recording feedback

During recording, the active line SHALL show elapsed time and a live input-level indicator.

#### Scenario: Speak into the microphone

- **WHEN** recording is active and the microphone receives input
- **THEN** the timer advances and the level meter responds

### Requirement: Save, replace, and delete

Stopping SHALL save the clip to the line; re-recording SHALL ask for confirmation and replace the previous clip; deleting SHALL ask for confirmation and remove it.

#### Scenario: Re-record a line

- **WHEN** a line already has a recording and the user confirms re-recording
- **THEN** the new clip replaces the old one after stopping

#### Scenario: Delete a recording

- **WHEN** the user confirms deletion
- **THEN** the line no longer shows a playback control and the clip is removed from local storage

### Requirement: Playback is single-active

Only one audio source SHALL play at a time; starting standard pronunciation, user line playback, reference take playback, or any recording SHALL stop the previously active source.

#### Scenario: Switch playback

- **WHEN** a recording is playing and the user plays another line or a reference take
- **THEN** the first stops and the second starts

#### Scenario: Reference and recording share the player

- **WHEN** a standard line is playing and the user starts recording
- **THEN** the standard playback stops before the microphone starts

### Requirement: Recording errors are actionable

Permission denial, missing devices, insecure contexts, and other recorder failures SHALL produce a human-readable message with a way to retry.

#### Scenario: Microphone permission denied

- **WHEN** the browser denies microphone access
- **THEN** the page explains how to allow it and the user can retry

### Requirement: Recording stops automatically

A line recording SHALL stop automatically at the configured limit (60 seconds) and still be saved.

#### Scenario: Reach the limit

- **WHEN** the recording reaches 60 seconds
- **THEN** it stops automatically and the clip is persisted

### Requirement: Recordings survive reload

Saved line recordings SHALL persist in IndexedDB and remain playable after the page is reloaded.

#### Scenario: Reload after recording

- **WHEN** the user records a line, reloads the page, and reopens the song
- **THEN** the recording is still available and playable

### Requirement: Reference-page line takes share the line recording

A line take recorded on the reference page SHALL be stored as the same line recording used by the study page, SHALL replace the previous clip after confirmation, and SHALL carry optional reference sync metadata.

#### Scenario: Re-record from the reference page

- **WHEN** the user re-records line two while the reference plays
- **THEN** the study page and reference page both play the new clip, and the old clip is gone

#### Scenario: Playback skips lead-in

- **WHEN** a shared line recording has reference sync metadata with a lead-in skip
- **THEN** normal line playback starts after the skip instead of playing recorded silence

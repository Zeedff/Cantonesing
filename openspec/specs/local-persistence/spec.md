# local-persistence Specification

## Purpose

在浏览器 IndexedDB 中可靠地保存歌曲、逐句/整段录音和未来的分析结果，支持替代、级联删除与版本化，且不把音频上传到任何服务器。

## Requirements

### Requirement: Songs persist across sessions

The system SHALL save, read, list, and delete songs in IndexedDB so that a reload of the application returns the same songs and lyrics.

#### Scenario: Song survives a reload

- **WHEN** a song is saved, the database is closed, and the repository is reopened
- **THEN** reading the song returns the same title, lyrics text, lines, and timestamps

### Requirement: Recordings preserve encoded bytes and media type

The system SHALL store recording audio as the encoded `ArrayBuffer` bytes together with the actual MIME type, duration, sample rate, and channel count; playback adapters reconstruct a Blob only when needed.

#### Scenario: Round-trip a line recording

- **WHEN** a line recording with WebM/Opus bytes and MIME type is saved and read back
- **THEN** the bytes, MIME type, duration, and line association are unchanged

### Requirement: Replacing a recording is atomic

Replacing a recording SHALL write the new recording and delete the previous recording plus any analyses attached to it in a single IndexedDB transaction.

#### Scenario: Re-record a line

- **WHEN** a new line recording replaces an existing one
- **THEN** the new recording is present, the previous recording is absent, and analyses that referenced the previous recording are absent

### Requirement: Deleting a song cascades

Deleting a song SHALL remove all of that song's line recordings, full recordings, analyses, and reference track in one transaction.

#### Scenario: Delete a song with recordings

- **WHEN** a song with two line recordings, one analysis, and a reference track is deleted
- **THEN** the song, all related recordings and analyses, and the reference track are gone

### Requirement: The v1 schema reserves analysis and metadata stores

The database SHALL keep the v1 `songs`, `recordings`, `analyses`, and `meta` stores, SHALL add `referenceTracks` at version 2, SHALL accept additive recording sync metadata at version 3 without new stores, and SHALL apply upgrade steps by previous version so existing data survives.

#### Scenario: Inspect the initial schema

- **WHEN** the database is opened for the first time
- **THEN** it contains `songs`, `recordings`, `analyses`, `referenceTracks`, and `meta` stores and stores schema version 3

#### Scenario: Upgrade a v1 database

- **WHEN** a database created at version 1 with songs and recordings is reopened
- **THEN** the v3 upgrade adds `referenceTracks` without recreating the v1 stores or losing data

#### Scenario: Upgrade a v2 database

- **WHEN** a database at version 2 with a reference track and recordings is reopened
- **THEN** version 3 preserves the reference track and recordings while accepting the new recording metadata

### Requirement: Storage failures are explicit

Quota, blocked, or version errors SHALL be converted into typed storage errors rather than being swallowed or reported as success.

#### Scenario: Quota exceeded

- **WHEN** IndexedDB rejects a write because the quota is exhausted
- **THEN** the caller receives a storage error identifying the failure, and no partial success is reported

### Requirement: Retired standalone full recordings are retained

The system SHALL keep existing recordings with `scope.kind = full` in local storage after the standalone full-recording UI is retired, SHALL NOT expose them through a standalone entry, and SHALL NOT count them as line progress.

#### Scenario: An older song has a standalone full recording

- **WHEN** a song recorded in an earlier version has a `scope=full` recording
- **THEN** the study page shows no standalone full-recording entry, line progress is unchanged, and the stored bytes remain available locally

### Requirement: Clearing a song's recordings is atomic

The system SHALL delete all recordings for a song and their analyses in one transaction, SHALL keep other songs and the song's reference track, and SHALL not report success on a partial failure.

#### Scenario: Clear one song

- **WHEN** the user clears all recordings for a song that also has a reference track
- **THEN** the recordings and analyses are gone, while the song, its reference track, and other songs remain

### Requirement: Recording sync metadata persists

The system SHALL persist optional reference sync metadata with a recording, including its reference start, vocal lead-in skip, and reference version, without changing ordinary line/full recordings that omit it.

#### Scenario: Round-trip a synced take

- **WHEN** a recording with sync metadata is saved and read back
- **THEN** its anchor, skip, and reference version are unchanged

#### Scenario: Ordinary recording

- **WHEN** a line or full recording without sync metadata is read back
- **THEN** it remains playable and exposes no sync data

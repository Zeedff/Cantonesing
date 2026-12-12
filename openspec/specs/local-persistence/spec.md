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

Deleting a song SHALL remove all of that song's line recordings, full recordings, and analyses in one transaction.

#### Scenario: Delete a song with recordings

- **WHEN** a song with two line recordings and one analysis is deleted
- **THEN** the song and all related recordings and analyses are gone

### Requirement: The v1 schema reserves analysis and metadata stores

The database SHALL create `analyses` and `meta` stores at version 1 even though pitch analysis is not implemented, so later analysis work does not require a migration merely to add them.

#### Scenario: Inspect the initial schema

- **WHEN** the database is opened for the first time
- **THEN** it contains `songs`, `recordings`, `analyses`, and `meta` stores and a stored schema version

### Requirement: Storage failures are explicit

Quota, blocked, or version errors SHALL be converted into typed storage errors rather than being swallowed or reported as success.

#### Scenario: Quota exceeded

- **WHEN** IndexedDB rejects a write because the quota is exhausted
- **THEN** the caller receives a storage error identifying the failure, and no partial success is reported

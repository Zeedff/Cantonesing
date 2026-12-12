# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Retired standalone full recordings are retained

The system SHALL keep existing recordings with `scope.kind = full` in local storage after the standalone full-recording UI is retired, SHALL NOT expose them through a standalone entry, and SHALL NOT count them as line progress.

#### Scenario: An older song has a standalone full recording

- **WHEN** a song recorded in an earlier version has a `scope=full` recording
- **THEN** the study page shows no standalone full-recording entry, line progress is unchanged, and the stored bytes remain available locally

### Requirement: Recording sync metadata persists

The system SHALL persist optional reference sync metadata with a recording, including its reference start, vocal lead-in skip, and reference version, without changing ordinary line/full recordings that omit it.

#### Scenario: Round-trip a synced take

- **WHEN** a recording with sync metadata is saved and read back
- **THEN** its anchor, skip, and reference version are unchanged

#### Scenario: Ordinary recording

- **WHEN** a line or full recording without sync metadata is read back
- **THEN** it remains playable and exposes no sync data

# Spec Delta

## MODIFIED Requirements

### Requirement: Deleting a song cascades

Deleting a song SHALL remove all of that song's line recordings, full recordings, analyses, and reference track in one transaction.

#### Scenario: Delete a song with recordings

- **WHEN** a song with two line recordings, one analysis, and a reference track is deleted
- **THEN** the song, all related recordings and analyses, and the reference track are gone

### Requirement: The v1 schema reserves analysis and metadata stores

The database SHALL keep the v1 `songs`, `recordings`, `analyses`, and `meta` stores, SHALL add a `referenceTracks` store keyed by `songId` at version 2, and SHALL apply upgrade steps by the previous version so existing data survives.

#### Scenario: Inspect the initial schema

- **WHEN** the database is opened for the first time
- **THEN** it contains `songs`, `recordings`, `analyses`, `referenceTracks`, and `meta` stores and stores schema version 2

#### Scenario: Upgrade a v1 database

- **WHEN** a database created at version 1 with songs and recordings is reopened
- **THEN** the v2 upgrade adds `referenceTracks` without recreating the v1 stores or losing data

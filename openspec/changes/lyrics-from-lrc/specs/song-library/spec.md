# Spec Delta

## MODIFIED Requirements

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

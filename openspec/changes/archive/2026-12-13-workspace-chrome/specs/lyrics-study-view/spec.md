# Spec Delta

## MODIFIED Requirements

### Requirement: All recordings can be cleared for the current song

The workspace more menu SHALL offer one confirmed bulk action that deletes all recordings and analyses for the current song, SHALL preserve the song, lyrics, and reference track, and SHALL reset recording progress.

#### Scenario: Clear a song with line and full takes

- **WHEN** the user confirms “清除本歌全部录音”
- **THEN** all line recordings, reference full takes, legacy full recordings, and their analyses are removed, while the song and reference audio remain

#### Scenario: Nothing to clear

- **WHEN** the song has no recordings
- **THEN** the clear action is disabled

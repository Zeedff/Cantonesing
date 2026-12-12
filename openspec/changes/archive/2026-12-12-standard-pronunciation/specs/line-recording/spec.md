# Spec Delta

## MODIFIED Requirements

### Requirement: Playback is single-active

Only one audio source SHALL play at a time; starting standard pronunciation, user recording playback, or recording SHALL stop the previously active source.

#### Scenario: Switch playback

- **WHEN** a recording is playing and the user plays another line
- **THEN** the first stops and the second starts

#### Scenario: Reference and recording share the player

- **WHEN** a standard line is playing and the user starts recording
- **THEN** the standard playback stops before the microphone starts

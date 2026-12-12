# Spec Delta

## MODIFIED Requirements

### Requirement: Playback is single-active

Only one audio source SHALL play at a time; starting standard pronunciation, user line playback, user full-passage playback, or any recording SHALL stop the previously active source.

#### Scenario: Switch playback

- **WHEN** a recording is playing and the user plays another line or the full passage
- **THEN** the first stops and the second starts

#### Scenario: Reference and recording share the player

- **WHEN** a standard line is playing and the user starts recording
- **THEN** the standard playback stops before the microphone starts

# Spec Delta

## MODIFIED Requirements

### Requirement: Playback is single-active

Only one audio source SHALL play at a time; starting standard pronunciation, user line playback, reference take playback, or any recording SHALL stop the previously active source.

#### Scenario: Switch playback

- **WHEN** a recording is playing and the user plays another line or a reference take
- **THEN** the first stops and the second starts

#### Scenario: Reference and recording share the player

- **WHEN** a standard line is playing and the user starts recording
- **THEN** the standard playback stops before the microphone starts

## ADDED Requirements

### Requirement: Reference-page line takes share the line recording

A line take recorded on the reference page SHALL be stored as the same line recording used by the study page, SHALL replace the previous clip after confirmation, and SHALL carry optional reference sync metadata.

#### Scenario: Re-record from the reference page

- **WHEN** the user re-records line two while the reference plays
- **THEN** the study page and reference page both play the new clip, and the old clip is gone

#### Scenario: Playback skips lead-in

- **WHEN** a shared line recording has reference sync metadata with a lead-in skip
- **THEN** normal line playback starts after the skip instead of playing recorded silence

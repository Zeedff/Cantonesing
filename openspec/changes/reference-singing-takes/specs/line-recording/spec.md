# Spec Delta

## ADDED Requirements

### Requirement: Reference-page line takes share the line recording

A line take recorded on the reference page SHALL be stored as the same line recording used by the study page, SHALL replace the previous clip after confirmation, and SHALL carry optional reference sync metadata.

#### Scenario: Re-record from the reference page

- **WHEN** the user re-records line two while the reference plays
- **THEN** the study page and reference page both play the new clip, and the old clip is gone

#### Scenario: Playback skips lead-in

- **WHEN** a shared line recording has reference sync metadata with a lead-in skip
- **THEN** normal line playback starts after the skip instead of playing recorded silence

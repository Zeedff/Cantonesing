# Spec Delta

## ADDED Requirements

### Requirement: Song cards expose peer practice entries

Each song card SHALL offer two direct, peer-level practice links for that song: “逐句跟读” and “原曲跟唱”. Neither SHALL require entering the other first.

#### Scenario: Open practice modes from the library

- **WHEN** the user views a song card
- **THEN** “逐句跟读” and “原曲跟唱” are both available and navigate to their respective pages

#### Scenario: No reference imported yet

- **WHEN** the song has no reference track and the user chooses “原曲跟唱”
- **THEN** the 原曲跟唱 page opens its import panel

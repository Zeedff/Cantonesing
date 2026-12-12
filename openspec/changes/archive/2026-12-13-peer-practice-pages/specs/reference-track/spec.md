# Spec Delta

## ADDED Requirements

### Requirement: Follow-along page is a direct peer from the library

The 原曲跟唱 page SHALL be reachable directly from its song card, SHALL keep its own import panel when no reference track exists, and SHALL return to the song library from its back and leave controls.

#### Scenario: Enter from the song card

- **WHEN** the user chooses “原曲跟唱” on a song card
- **THEN** the 原曲跟唱 page opens directly with its import panel or player

#### Scenario: Return to the library

- **WHEN** the user presses the page back control
- **THEN** the app returns to the song library, not the 逐句跟读 page

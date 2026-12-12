# Spec Delta

## MODIFIED Requirements

### Requirement: Follow-along page is named 原曲跟唱

The workspace SHALL keep the song title as its heading and SHALL select 原曲跟唱 through a visible mode tab. The document title SHALL include 原曲跟唱 while in this mode.

#### Scenario: Open the follow-along page

- **WHEN** the user switches to 原曲跟唱
- **THEN** the workspace remains on the same song, the 原曲跟唱 tab is active, and the player follows below the shared header

### Requirement: Follow-along page is a direct peer from the library

The 原曲跟唱 mode SHALL be reachable from the song workspace tabs, SHALL keep its own import panel when no reference track exists, and SHALL return to the song library from its back and leave controls.

#### Scenario: Enter from the song card

- **WHEN** the user chooses “进入练习” and then the 原曲跟唱 tab
- **THEN** the 原曲跟唱 content opens directly with its import panel or player

#### Scenario: Return to the library

- **WHEN** the user presses the page back control
- **THEN** the app returns to the song library

# Spec Delta

## MODIFIED Requirements

### Requirement: Study page is named 逐句跟读

The song workspace SHALL use the song title as its heading and SHALL select 逐句跟读 mode through a visible mode tab. The document title SHALL include 逐句跟读 while in this mode.

#### Scenario: Open the study page

- **WHEN** the user enters a song with “进入练习”
- **THEN** the workspace heading is the song title, the 逐句跟读 tab is active, and 原曲跟唱 is available beside it

#### Scenario: Return from 原曲跟唱

- **WHEN** the user switches from 原曲跟唱 to 逐句跟读
- **THEN** the same song workspace shows the study view without re-entering the song

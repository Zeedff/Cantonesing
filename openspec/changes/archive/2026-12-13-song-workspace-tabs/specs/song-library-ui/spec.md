# Spec Delta

## REMOVED Requirements

### Requirement: Song cards expose peer practice entries

**Reason**: Each song now has one workspace entry; practice modes are chosen inside the workspace.

**Migration**: Use the single “进入练习” action, then switch modes with the top tabs.

## ADDED Requirements

### Requirement: Song cards expose one workspace entry

Each song card SHALL offer one primary “进入练习” action that opens the song workspace in 逐句跟读 mode. The song title SHALL remain a heading, not a second entry link.

#### Scenario: Open a song workspace

- **WHEN** the user views a song card
- **THEN** one “进入练习” action opens the song at 逐句跟读, where the 原曲跟唱 tab is also available

#### Scenario: No reference imported yet

- **WHEN** the song has no reference track and the user switches to 原曲跟唱
- **THEN** the 原曲跟唱 page opens its import panel

# Spec Delta

## ADDED Requirements

### Requirement: Per-character standard reading is available in 原曲跟唱

For every Han character with a Jyutping reading, the 原曲跟唱 lyric view SHALL let the user tap that character to play its standard pronunciation, using the current pronunciation settings, without requiring an LRC or reference track.

#### Scenario: Tap a character

- **WHEN** the user taps a character in 原曲跟唱
- **THEN** that character's standard reading plays and other audio stops

#### Scenario: Line seek remains available

- **WHEN** the user taps the line timestamp
- **THEN** the original audio seeks to that line's start

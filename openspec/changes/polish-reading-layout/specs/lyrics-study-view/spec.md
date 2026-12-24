## REMOVED Requirements

### Requirement: Standard line control sits before the lyric text

**Reason**: Narrow screens need the line width for Jyutping.
**Migration**: Use the labelled standard control below the lyrics.

### Requirement: Recording leads the line action row

**Reason**: Listening and recording share a row in practice order.
**Migration**: Record after the standard control.

## ADDED Requirements

### Requirement: Study controls follow the annotated line

Each study line SHALL put the standard reading and recording controls together below the annotated text, in that order. The row MAY wrap on narrow screens.

#### Scenario: Review a recorded line

- **WHEN** a line has a saved recording
- **THEN** standard reading, re-record, playback with duration and delete appear in order

#### Scenario: Record a line

- **WHEN** the line is recording
- **THEN** standard reading is disabled and stop, timer and input level are available

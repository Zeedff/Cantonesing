## ADDED Requirements

### Requirement: Compact original-track controls on phones

On narrow screens the reference dock SHALL keep original transport and full-take controls directly reachable. It SHALL hide the filename, alignment status, replacement and removal behind an accessible 原曲 disclosure by default. Expanding or collapsing it SHALL preserve playback and position.

#### Scenario: Practice with a loaded reference

- **WHEN** the user opens 原曲跟唱 with an imported track and no full take on a phone
- **THEN** the default dock has two rows with direct play, seek, time, track disclosure and recording controls

#### Scenario: Manage the reference

- **WHEN** the user expands 原曲
- **THEN** the filename, LRC status, replacement and removal controls become visible without interrupting playback
- **AND** the user can collapse the details without changing the reference

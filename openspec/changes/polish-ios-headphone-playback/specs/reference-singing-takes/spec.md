## ADDED Requirements

### Requirement: Center iOS vocals independently of reference volume
The iOS app SHALL route recorded vocals equally to both headphone channels on playback and SHALL apply the reference volume independently without rewriting stored clips.

#### Scenario: Existing recording with one silent channel
- **WHEN** the user plays an existing vocal with signal on only one side in line practice or a singing take
- **THEN** both headphone channels carry the vocal

#### Scenario: Adjust the reference during playback
- **WHEN** the user moves the reference slider from 100% to 30%, then 0% and back during a line or full take
- **THEN** the reference level changes immediately, mutes at zero and returns without restarting playback or changing the vocal level or reference stereo balance

#### Scenario: Replay after switching takes
- **WHEN** a user stops playback or switches takes while the app is preparing a two-channel vocal
- **THEN** the previous vocal stays stopped and the original recording remains unchanged

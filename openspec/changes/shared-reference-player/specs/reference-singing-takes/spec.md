# Spec Delta

## ADDED Requirements

### Requirement: Reference playback survives a practice-mode switch

The original reference track SHALL keep playing when the user switches from 原曲跟唱 to 逐句跟读, and the study view SHALL expose a compact background player for that audio. Starting a study line recording or standard reading SHALL stop the reference audio first.

#### Scenario: Switch while the reference is playing

- **WHEN** the original reference audio is playing and the user selects 逐句跟读
- **THEN** the reference audio keeps playing and a background player is visible

#### Scenario: Start study audio

- **WHEN** the reference audio is playing and the user plays or records a study line
- **THEN** the reference audio stops before the study audio starts

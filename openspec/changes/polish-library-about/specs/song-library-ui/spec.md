## ADDED Requirements

### Requirement: Compact library about section
The library footer SHALL keep the author, email and app version visible while the “关于与隐私” disclosure is initially collapsed.

#### Scenario: Inspect and close about information
- **WHEN** the user opens “关于与隐私”
- **THEN** the recording storage note, Jyutping attribution, MIT license, source link and privacy link appear
- **WHEN** the user closes it
- **THEN** those details are hidden and the author, email link and version remain visible

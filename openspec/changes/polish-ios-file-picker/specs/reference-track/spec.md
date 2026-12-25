## ADDED Requirements

### Requirement: Choose local files in the iOS app before type validation

The iOS app SHALL allow choosing local files for both reference audio and optional LRC without restricting the system picker by file type. It SHALL validate the selection locally and retain the existing import limits.

#### Scenario: Select supported files without reliable type metadata
- **WHEN** a user picks an MP3 or M4A and a timestamped LRC with missing or generic binary MIME types
- **THEN** the iOS app accepts the files for import and can save the reference track and timeline

#### Scenario: Wrong file or cancellation
- **WHEN** the user chooses an unrelated file for either slot or cancels the picker
- **THEN** the current selection stays intact and a wrong file produces a readable message

# Spec Delta

## REMOVED Requirements

### Requirement: Whole-song recording is clearly deferred

**Reason**: The standalone full-recording entry is replaced by the “跟原曲” reference page and its synced full take.

**Migration**: Use the “跟原曲” entry to record a full take while the imported original plays.

## MODIFIED Requirements

### Requirement: Reference-track entry is visible on the study page

The study page SHALL show the “跟原曲” entry as the single whole-passage entry, SHALL indicate whether a reference track is already imported, and SHALL open the dedicated reference page without loading the audio bytes.

#### Scenario: No reference track

- **WHEN** the user opens a song with no reference track
- **THEN** a “跟原曲” card marked “未导入” links to the reference page

#### Scenario: Existing reference track

- **WHEN** the song has an imported reference track
- **THEN** the entry is marked “已导入” and still opens the same page

#### Scenario: No standalone full-recording entry

- **WHEN** the user opens a song
- **THEN** no “整段录制” card or `/full-recording` route is offered

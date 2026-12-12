# Spec Delta

## ADDED Requirements

### Requirement: Reference-track entry is visible on the study page

The study page SHALL show a “跟原曲” entry next to the full-passage entry, SHALL indicate whether a reference track is already imported, and SHALL open the dedicated reference page without loading the audio bytes.

#### Scenario: No reference track

- **WHEN** the user opens a song with no reference track
- **THEN** a “跟原曲” card marked “未导入” links to the reference page

#### Scenario: Existing reference track

- **WHEN** the song has an imported reference track
- **THEN** the entry is marked “已导入” and still opens the same page

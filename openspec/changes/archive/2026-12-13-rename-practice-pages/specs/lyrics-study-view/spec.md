# Spec Delta

## MODIFIED Requirements

### Requirement: Reference-track entry is visible on the study page

The 逐句跟读 page SHALL show the “原曲跟唱” entry as the single whole-passage entry, SHALL indicate whether a reference track is already imported, and SHALL open the dedicated 原曲跟唱 page without loading the audio bytes.

#### Scenario: No reference track

- **WHEN** the user opens a song with no reference track
- **THEN** a “原曲跟唱” card marked “未导入” links to the reference page

#### Scenario: Existing reference track

- **WHEN** the song has an imported reference track
- **THEN** the “原曲跟唱” entry is marked “已导入” and still opens the same page

#### Scenario: No standalone full-recording entry

- **WHEN** the user opens a song
- **THEN** no “整段录制” card or `/full-recording` route is offered

## ADDED Requirements

### Requirement: Study page is named 逐句跟读

The study page SHALL display “逐句跟读” as its page label and SHALL include it in the document title while preserving the song title as the primary heading.

#### Scenario: Open the study page

- **WHEN** the user opens a song from the library
- **THEN** the header shows “逐句跟读” with the song title and the page title includes both

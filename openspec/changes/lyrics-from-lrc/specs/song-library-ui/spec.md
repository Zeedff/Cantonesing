# Spec Delta

## MODIFIED Requirements

### Requirement: Create song dialog validates and navigates

The create dialog SHALL require a title only, SHALL NOT render a lyrics field, and SHALL navigate to the new song after creation.

#### Scenario: Create from sample lyrics

- **WHEN** the user chooses “使用示例歌词” and submits the pre-filled title
- **THEN** a song is created with the sample lyrics and the app navigates to its study page

#### Scenario: Title only

- **WHEN** the user enters a title and submits
- **THEN** a song is created with no lyric lines and the app navigates to its study page

#### Scenario: Missing title

- **WHEN** the user submits an empty title
- **THEN** the dialog shows a validation message and does not create a song

# song-library-ui Specification

## Purpose

让用户在歌曲库中看到已有歌曲、创建新歌曲，并在删除前得到明确确认；所有列表状态都来自本地持久化的歌曲摘要。

## Requirements

### Requirement: Empty library guidance

When no songs exist, the library SHALL show an empty state with a primary create action and a sample-lyrics action.

#### Scenario: First visit

- **WHEN** the library contains no songs
- **THEN** the user sees an empty-state message, a “新建歌曲” action, and a “使用示例歌词” action

### Requirement: Song summaries are visible

The library SHALL list each song's title, line count, recorded-line count, and last update date.

#### Scenario: Library with songs

- **WHEN** the library contains two songs
- **THEN** both songs appear as cards with their title and progress information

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

### Requirement: Destructive actions require confirmation

Deleting a song SHALL require an explicit confirmation that warns that all recordings will be removed.

#### Scenario: Cancel deletion

- **WHEN** the user opens the delete confirmation and chooses cancel
- **THEN** the song remains in the library

### Requirement: Storage failures are visible and retryable

If loading or deleting songs fails, the library SHALL show an error banner with a retry or dismiss path.

#### Scenario: Library load fails

- **WHEN** the song list cannot be read
- **THEN** an error banner offers a retry action

### Requirement: Song cards expose one workspace entry

Each song card SHALL offer one primary “进入练习” action that opens the song workspace in 逐句跟读 mode. The song title SHALL remain a heading, not a second entry link.

#### Scenario: Open a song workspace

- **WHEN** the user views a song card
- **THEN** one “进入练习” action opens the song at 逐句跟读, where the 原曲跟唱 tab is also available

#### Scenario: No reference imported yet

- **WHEN** the song has no reference track and the user switches to 原曲跟唱
- **THEN** the 原曲跟唱 page opens its import panel

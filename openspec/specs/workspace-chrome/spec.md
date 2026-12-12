# workspace-chrome Specification

## Purpose

把歌曲的两个练习模式收进一个共享、轻薄的工作区外壳：顶栏只负责导航和模式，播放器固定在底部，设置和录音管理收进一个可发现的更多菜单。

## Requirements

### Requirement: Shared workspace header is slim

The song workspace SHALL keep only the library back control, song title, mode tabs, and a more-actions control sticky. Playback and take controls SHALL not be part of the sticky header.

#### Scenario: Scroll a song

- **WHEN** the user scrolls through the lyrics
- **THEN** the header occupies only the compact title/tabs/menu area and leaves the lyric area visible

### Requirement: Reference playback lives in a bottom dock

When a reference track exists, the 原曲跟唱 mode SHALL place the original player and take controls in a bottom dock, SHALL respect the safe-area inset, and SHALL reserve enough page padding so the final lyric line is not covered.

#### Scenario: Play while scrolled down

- **WHEN** the user scrolls the 原曲跟唱 lyrics while the original is playing
- **THEN** the player remains reachable in the bottom dock and the content can scroll above it without being hidden at the end

### Requirement: Workspace menu exposes settings and recording management

Both modes SHALL expose a top-right more menu with pronunciation settings and the confirmed clear-recordings action. The clear item SHALL show the current recording count and SHALL be disabled when none exist.

#### Scenario: Open settings from 原曲跟唱

- **WHEN** the user opens the more menu on 原曲跟唱 and chooses 发音设置
- **THEN** the pronunciation settings dialog opens without leaving the current mode

#### Scenario: Clear from the menu

- **WHEN** the user chooses 清除本歌全部录音 from the menu and confirms
- **THEN** all recordings and analyses are removed while the song, lyrics, and reference track remain

### Requirement: Mode tabs protect active recordings

While a recording is being requested, recorded, or saved, the mode tabs SHALL be disabled so switching modes cannot silently discard the take.

#### Scenario: Try to switch during recording

- **WHEN** a take is recording and the user tries the other mode tab
- **THEN** navigation does not occur and the recording continues

# lyrics-import Specification

## Purpose

把用户粘贴的纯文本歌词转换成稳定、可标注、可录音的逐行模型，并保留原始歌词文本以便以后重新解析或迁移。

## Requirements

### Requirement: Plain-text lyrics are split into ordered lines

The system SHALL normalize line endings, split the pasted text into lines, trim surrounding whitespace, discard empty lines, and preserve the remaining line order.

#### Scenario: CRLF lyrics with blank lines

- **WHEN** the user pastes `"第一句\r\n\r\n  第二句  \r\n"`
- **THEN** the parsed lyrics contain exactly two non-blank lines in order: `第一句` and `第二句`

#### Scenario: Empty lyrics are rejected

- **WHEN** the user submits lyrics that are empty or contain only whitespace
- **THEN** parsing fails with a validation error and no song is created

### Requirement: Parsed lines have stable identity within a song

Each non-blank lyric line SHALL receive a unique identifier and a zero-based index that remain stable for the lifetime of the song.

#### Scenario: Creating a song from the same input

- **WHEN** a song is created with the application-provided identifier generator
- **THEN** each line ID is generated once, line indexes start at zero, and later reads return the same IDs

### Requirement: Non-Chinese content is preserved verbatim

The parser SHALL preserve punctuation, Latin letters, digits, spaces inside a line, and other non-Chinese content exactly as typed, except for surrounding whitespace trimming.

#### Scenario: Mixed-language lyric line

- **WHEN** the user pastes a line containing Chinese, English, digits, and punctuation
- **THEN** the stored line text is unchanged apart from trimmed leading and trailing whitespace

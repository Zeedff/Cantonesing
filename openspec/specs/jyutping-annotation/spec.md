# jyutping-annotation Specification

## Purpose

为歌词中的每个汉字提供符合 LSHK 粤拼方案的逐字读音与数字声调，并让标点、拉丁字母和未知字符可以安全地原样显示。

## Requirements

### Requirement: Each code point receives an annotation slot

The system SHALL return one annotation entry per Unicode code point in the line, in original order, with either a Jyutping reading or no reading.

#### Scenario: Chinese text with punctuation

- **WHEN** a line contains Chinese characters and punctuation
- **THEN** each character has an annotation entry, and punctuation entries have no reading

#### Scenario: Latin letters and digits

- **WHEN** a line contains Latin letters or digits
- **THEN** those entries are preserved with no Jyutping reading

### Requirement: Word context selects polyphonic readings

The pronunciation source SHALL use word-level context so that common polyphonic characters receive the context-appropriate reading.

#### Scenario: Polyphonic words in context

- **WHEN** the line contains `銀行` or `行走`
- **THEN** the annotations use `ngan4 hong4` for `銀行` and `hang4 zau2` for `行走`

### Requirement: Tone numbers are extracted from readings

The system SHALL split a reading on whitespace into syllables and extract a trailing digit from 1 to 6 as the tone for each syllable.

#### Scenario: Single-syllable reading

- **WHEN** the dictionary returns `neoi5`
- **THEN** the syllable text is `neoi5` and its tone is `5`

#### Scenario: Ligature with two syllables

- **WHEN** the dictionary returns `cin1 ngaa5` for one code point
- **THEN** two syllables are exposed for that code point, with tones `1` and `5`

### Requirement: Unknown characters never crash annotation

If the dictionary has no reading for a character, the system SHALL keep the character and mark its reading as unknown without throwing.

#### Scenario: Character absent from the dictionary

- **WHEN** a line contains a character the dictionary does not know
- **THEN** annotation completes, the character remains visible, and its reading is marked unknown

### Requirement: Dictionary failures are explicit and retryable

If the pronunciation dictionary cannot be loaded, the system SHALL surface a typed failure and allow a later retry instead of returning incorrect readings.

#### Scenario: Dictionary chunk fails to load

- **WHEN** the dynamic dictionary import rejects
- **THEN** the caller receives a dictionary-load error and a subsequent annotation attempt may retry the import

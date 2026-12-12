# standard-pronunciation Specification

## Purpose

为每一行歌词提供可回放的标准粤语参照，并允许学习者点单个汉字听到与歌词标注一致的读音；默认离线，可选 Azure 自然语音。

## Requirements

### Requirement: Single-character playback uses the annotated reading

The system SHALL play a single Han character using the reading already displayed for that character, resolving the syllable audio from the offline jyutnet bank rather than re-guessing polyphonic characters.

#### Scenario: Polyphonic character in context

- **WHEN** the line `要開會` displays `要` as `jiu3`
- **THEN** tapping `要` plays the `jiu3` syllable, not `jiu1`

#### Scenario: Multi-syllable character

- **WHEN** one character has a reading such as `cin1 ngaa5`
- **THEN** the system plays both syllables in order

#### Scenario: Punctuation and unknown characters

- **WHEN** the user taps punctuation or a character without a reading
- **THEN** no audio request is made

### Requirement: Line playback prefers natural speech but always has an offline path

For a line, the system SHALL use Azure natural speech when a key and region are configured and the user prefers natural lines; otherwise it SHALL play the jyutnet syllable sequence. If Azure fails, it SHALL fall back to the offline sequence and inform the user.

#### Scenario: Azure not configured

- **WHEN** no Azure key is configured
- **THEN** the line plays as a sequence of jyutnet syllables

#### Scenario: Azure configured

- **WHEN** a valid key/region and a voice are configured
- **THEN** the line plays through Azure in the selected Cantonese voice

#### Scenario: Azure failure

- **WHEN** Azure returns an auth, quota, or network error
- **THEN** the line falls back to the offline syllable sequence and a non-blocking notice explains the fallback

### Requirement: Voice and source are configurable

The system SHALL expose provider settings for Azure key, region, voice, and whether natural line speech is preferred, and SHALL make the pronunciation source replaceable behind a port.

#### Scenario: Change voice

- **WHEN** the user changes the Azure voice from HiuMaan to WanLung and saves
- **THEN** subsequent line playback uses WanLung, and cached audio for the other voice is not reused

#### Scenario: No Azure key means no alternate voice

- **WHEN** no Azure key is configured
- **THEN** the natural-voice selector is disabled and the settings UI explains that lines and characters use the single offline male voice

#### Scenario: Clear credentials

- **WHEN** the user clears the Azure key
- **THEN** the key is removed from local settings and line playback returns to the offline sequence

### Requirement: Standard playback is privacy-transparent

The system SHALL keep jyutnet syllable audio and user recordings on the device, and SHALL send line text to Azure only when the user has configured a key and natural line speech is enabled.

#### Scenario: Offline use

- **WHEN** the user has not configured Azure
- **THEN** no lyric text leaves the browser for pronunciation

#### Scenario: Settings disclosure

- **WHEN** the user opens pronunciation settings
- **THEN** the dialog explains that only line text may be sent to Azure, recordings are never uploaded, and the key is stored locally

### Requirement: Standard and user audio share one player

The app SHALL coordinate standard pronunciation and user recordings through one active playback, stopping the current source when another starts or when recording begins.

#### Scenario: Start recording during reference playback

- **WHEN** a standard line is playing and the user starts recording
- **THEN** standard playback stops before the microphone starts

#### Scenario: Play a recording during reference playback

- **WHEN** a user recording is played while a standard clip is playing
- **THEN** the standard clip stops and only the recording plays

### Requirement: Missing assets and syllables are explicit

If the jyutnet bank is not installed, a syllable is missing, or the browser cannot decode Opus, the system SHALL show an actionable error rather than playing a wrong or silent clip.

#### Scenario: Missing syllable audio

- **WHEN** the requested syllable has no file in the bank
- **THEN** the user sees an error naming the missing syllable and can try the natural line or another source

### Requirement: Standard playback speed is adjustable

The system SHALL offer fixed standard-pronunciation speeds (1.0×, 1.15×, 1.3×, 1.45×, 1.6×), default to 1.3× “适中” speed, and SHALL keep user-recording playback at 1.0×.

#### Scenario: Choose a slower learning speed

- **WHEN** the user selects 0.9× in pronunciation settings
- **THEN** subsequent standard pronunciation plays at 0.9× while user recordings still play at their recorded speed

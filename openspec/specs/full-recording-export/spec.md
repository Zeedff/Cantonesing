# full-recording-export Specification

## Purpose

允许用户把当前歌曲的唯一整段录音下载到本机，保留原始编码格式，便于个人保存或迁移。导出仅针对整段录音，不包含逐句录音、批量备份或导入恢复能力。

## Requirements

### Requirement: Export the current full-passage recording

The system SHALL let the user download the current song's full-passage recording as a file containing the original encoded bytes and a filename using the actual format extension.

#### Scenario: Export a WebM/Opus take

- **WHEN** the user presses “导出整段录音” on a song whose take is WebM/Opus
- **THEN** the browser downloads a `.webm` file containing the original bytes

#### Scenario: Safari/MP4 take

- **WHEN** the take's MIME type is `audio/mp4`
- **THEN** the exported filename uses `.m4a` and the original bytes are preserved

### Requirement: Export does not re-encode or include other recordings

The export SHALL NOT transcode the audio and SHALL NOT include line recordings, other songs, or an import/restore flow.

#### Scenario: Export scope

- **WHEN** the user exports a full-passage take
- **THEN** only that take is downloaded; line recordings and other songs are not included

### Requirement: Export filenames are safe

The suggested filename SHALL use the song title, “整段录音”, and the actual extension, with path-invalid characters replaced.

#### Scenario: Title with punctuation

- **WHEN** the song title contains `/`, `:`, or full-width equivalents
- **THEN** those characters are replaced in the filename and the download still starts

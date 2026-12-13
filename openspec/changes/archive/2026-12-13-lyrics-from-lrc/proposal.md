# Proposal

## Why

新建歌曲目前强制粘贴歌词；用户希望先建标题，再在学习页手写歌词，或直接导入原曲跟唱用的 LRC，把 LRC 文本作为歌词。这样更符合“先有歌，再补词”的流程，也避免同一份歌词输入两次。

## What Changes

- 新建歌曲只要求标题；歌词可以为空。
- 逐句跟读页提供歌词录入/编辑入口；已有录音时提示修改歌词可能使旧逐句录音失去对应关系。
- 原曲跟唱导入音频 + LRC 时：
  - 如果歌曲还没有歌词，使用 LRC 的文本生成歌词行，并按时间戳建立时间轴；
  - 如果已有歌词，保持现有行为，只做 best-effort 对齐，不覆盖歌词。
- 编辑歌词后，如果已有 LRC 参考音，重新对齐时间轴。
- 更新 song-library / song-library-ui / reference-track specs，并新增 lyrics-editing capability。
- 不改变 IndexedDB schema；复用现有 Song.lines 与 ReferenceTrack。

## Capabilities

- `song-library`: optional lyrics at creation.
- `song-library-ui`: title-only create dialog.
- `reference-track`: LRC seeds empty lyrics.
- `lyrics-editing` (new): manual entry and editing.

## Impact

- domain CreateSongInput / createSong
- new updateSongLyrics use case; importReferenceTrack
- LibraryPage / CreateSongDialog / LyricsDialog / SongPage / ReferenceTrackPage / WorkspaceMenu
- tests, UI_MAP, STATUS, plan, CHANGELOG

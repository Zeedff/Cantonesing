# Proposal

## Why

用户希望“逐句跟读”和“原曲跟唱”是歌曲库下的同级练习入口，而不是必须先进入逐句跟读页、再点一个入口卡片。

## What Changes

- 歌曲库的每张歌曲卡新增两个并列入口：**逐句跟读**、**原曲跟唱**。
- 移除逐句跟读页里的“原曲跟唱”入口卡片。
- 原曲跟唱页的返回按钮改为“歌曲库”，返回歌曲库而不是逐句跟读。
- 保留歌曲标题链接默认进入逐句跟读。
- 路由不变：`/songs/:songId`、`/songs/:songId/reference`。
- 更新测试、UI_MAP、README、STATUS 与 OpenSpec。

## Capabilities

- `song-library-ui`: 歌曲卡并列练习入口。
- `lyrics-study-view`: 移除页内“原曲跟唱”入口。
- `reference-track`: 原曲跟唱可从歌曲库直接进入，返回歌曲库。

## Impact

- `SongCard`、`LibraryPage`、`SongPage`、`ReferenceTrackPage`、相关测试与文档。

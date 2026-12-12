# Proposal

## Why

“逐句跟读”和“原曲跟唱”现在是歌曲库卡片上的两个并列按钮。用户希望歌曲库每首歌只保留一个入口（“进入练习”），进入歌曲工作区后，再在顶部栏用两个 tab 切换“逐句跟读 / 原曲跟唱”。

## What Changes

- 歌曲库每张歌曲卡只保留一个主按钮：“进入练习”。
- 两个练习页共用一个歌曲工作区头部：返回歌曲库、歌曲名、`逐句跟读｜原曲跟唱` 模式 tab。
- 进入“进入练习”默认打开逐句跟读；切换 tab 不重新选歌。
- 移除逐句跟读页的页面小标签和原曲跟唱页的页面大标题；模式由 active tab 表达，歌名作为工作区标题。
- 原曲跟唱页的原曲播放器和跟唱控制条保留在 tab 下方。
- 更新测试、UI_MAP、README、STATUS 与 OpenSpec。

## Capabilities

- `song-library-ui`: 单入口按钮。
- `lyrics-study-view`: 逐句跟读作为默认 tab。
- `reference-track`: 原曲跟唱作为同级 tab，返回歌曲库。

## Impact

- SongCard、两个页面头部、新增共享 `PracticeModeSwitch`、测试与文档。

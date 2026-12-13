# Proposal

## Why

用户审查认为当前界面仍是“暖色 + 圆角卡片”的通用组合：歌曲库有大 hero 和卡片堆叠，歌词每句一张重卡片，tone colors 被大量 UI 装饰稀释。需要把“歌词本 / 唱片封套”真正落到排版和结构上。

## What Changes

- 歌曲库有歌曲时收成紧凑书架头部；移除大段营销 hero 和英文装饰标签。
- 歌曲卡改成书单式平铺行：细线分隔、衬线歌名、进度；移除非可点击卡片的 lift hover。
- 新增 `--font-display`（Noto Serif CJK HK），仅用于歌名/页面标题/空状态标题。
- 逐句跟读与原曲跟唱的歌词改成连续纸面 sheet：行间细线、无单行卡片阴影/圆角；active/recording 用淡底和左侧 inset 线。
- 保留用户已确认的布局：标准按钮在歌词前、录音按钮在动作区首位、两者中心对齐。
- 纯视觉与文案调整；不改路由、录音、LRC、播放行为。

## Capabilities

无行为契约变化；`skip_specs: true`。

## Impact

- tokens、LibraryPage、SongCard、SongPage、LyricLineCard、ReferenceTrackPage、EmptyState/CreateSongDialog 文案与样式、UI_MAP/STATUS。

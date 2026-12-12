# Proposal

## Why

用户已确认两个练习页面的固定叫法：学习页改名为“逐句跟读”，跟原曲页改名为“原曲跟唱”。统一名称后，页面标题、入口、返回链接和沟通用语不再混用“学习页/跟曲页/跟唱页”。

## What Changes

- 学习页可见标题与 `document.title` 使用“逐句跟读”。
- 跟原曲页标题、`document.title`、错误文案使用“原曲跟唱”。
- 学习页入口卡片由“跟原曲”改为“原曲跟唱”。
- 跟原曲页返回按钮由“返回歌词”改为“返回逐句跟读”。
- 同步更新相关提示、确认文案、测试、README、STATUS、UI_MAP。
- 不改变路由、录音数据、播放行为或页面层级；当前入口仍在逐句跟读页内。

## Capabilities

### New Capabilities

（无。）

### Modified Capabilities

- `lyrics-study-view`: 页面名与“原曲跟唱”入口文案。
- `reference-track`: 页面名与返回链接文案。

## Impact

- `src/ui/pages/SongPage.tsx`、`ReferenceTrackPage.tsx`、`ReferenceTrackEntry.tsx`
- 对应测试、`docs/UI_MAP.md`、README/STATUS

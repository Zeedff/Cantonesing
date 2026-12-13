# Proposal

## Why

切换逐句跟读/原曲跟唱时，两个路由页面会重新读取 IndexedDB、词典标注和参考音，即使刚刚已经加载过。用户希望共享歌曲工作区只刷新需要的内容。

## What Changes

- 新增内存级 song workspace cache（仅当前歌曲）：
  - `StudyView`（歌词、录音、进度）
  - `ReferenceTrack`（音频、LRC、时间轴）及“已知没有参考音”的状态
- 页面初始化优先使用缓存；切换回来时直接渲染已缓存数据，不重新请求。
- 首次访问/显式 reload/录音变更后仍读取并更新缓存。
- 删除歌曲时清理对应缓存。
- 不改变数据库 schema、路由或 UI；播放器状态/跨 tab 播放留到后续 shared-player 步骤。

## Capabilities

无行为契约变化；`skip_specs: true`。

## Impact

- `src/ui/state/workspaceCache.ts`
- SongPage/ReferenceTrackPage 的数据加载
- LibraryPage 删除时清缓存
- tests / STATUS / plan

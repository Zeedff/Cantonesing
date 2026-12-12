# Proposal

## Why

用户已完成逐句练习与标准发音，下一步需要一个简单的“整段录制”：按开始录完整首/整段歌词，停止后回放自己的版本。它不涉及原曲音频或时间轴，因此不引入歌曲版权内容；只录制用户自己的声音并保存在本机。

## What Changes

- 学习页不再把整段录音控件放在页面底部；改为歌词上方的“整段录制”入口卡片，进入独立页面。
- 独立页面顶部固定录音控制条（开始/停止、计时/电平、回放、重录、删除），下方展示全部歌词。
- 每首歌保留一条整段用户录音；最长 5 分钟自动停止；刷新后从 IndexedDB 恢复。
- 整段录音与按句录音、标准发音共用单录音器/单播放器，互斥协调。
- 整段录音不参与“已录 X / Y 句”进度统计。
- 不做 LRC、逐句对齐、原曲/伴奏播放或音准分析。

## Capabilities

### New Capabilities

- `whole-song-recording`: 整段用户录音的录制、持久化、回放、重录与删除。

### Modified Capabilities

- `lyrics-study-view`: 原来要求“整段录制仅为禁用占位”，改为提供可用的整段录制区。
- `line-recording`: 单播放/单录音约束扩展到整段录音。

## Impact

- 新增 `saveFullRecording` 应用用例与 `FullRecordingSection` UI。
- 泛化 `useRecorder` 的录音目标（line / full）与每次启动的最大时长。
- 复用现有 `RecordedClip`、`RecordingScope.full`、`Recording`、repository 与播放器；无 IndexedDB schema 变更。

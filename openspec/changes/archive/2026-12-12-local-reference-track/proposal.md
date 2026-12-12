# Proposal

## Why

用户希望跟着自己合法拥有的原曲或伴奏练习。v0.3.1 只能逐句录音和整段录制，没有原曲播放与时间轴。需要在不提供任何在线来源、不上传文件的前提下，让用户从本机导入音频，并用可选 LRC 做逐句高亮。

## What Changes

- 学习页新增“跟原曲”入口，进入独立页面 `/songs/:songId/reference`。
- 用户从本机选择音频（必需）和 LRC（可选）；音频上限 100 MB，LRC 上限 2 MB。
- 新增 `ReferenceTrack`（每首歌一条，按 `songId` 覆盖）与 IndexedDB v2 `referenceTracks` store；删除歌曲时级联删除。
- 纯 domain 的 LRC 解析与歌词对齐：多时间戳、offset、增强词标签、重复行顺序消费、行数相同则序号回退；不修改原歌词；未匹配数量可提示。
- 共享 `AudioPlayback` 扩展暂停、恢复、seek、时间/时长与进度订阅；独立页面提供 sticky 播放条、进度拖动、当前句高亮、点击歌词 seek、自动滚动（尊重减少动态与手动滚动）。
- 不提供 URL/HLS/DRM/在线流媒体导入，不捆绑版权音频或歌词，不做音准比对、下载或批量管理。

## Capabilities

### New Capabilities

- `reference-track`: 本机参考音频、可选 LRC 时间轴、跟唱播放与单曲管理。

### Modified Capabilities

- `local-persistence`: 数据库 v2、参考音存储与级联删除。
- `lyrics-study-view`: 学习页显示“跟原曲”入口和导入状态。

## Impact

- `src/domain`：`ReferenceTrack`/`LineTiming`、`parseLrc`、`alignLrc`、`activeLineIdAt`、`LocalFilePicker`、`AudioPlayback` 扩展。
- `src/application`：导入/读取/删除参考音用例，`StudyView.hasReferenceTrack`。
- `src/adapters`：IndexedDB v2、`BrowserFilePicker`、`HtmlAudioPlayback` 时间/seek。
- `src/ui`：入口卡片、跟原曲页面、播放条、歌词高亮与测试。
- 文档：ADR 0003、STATUS/DEVELOPMENT_PLAN/CHANGELOG/README。

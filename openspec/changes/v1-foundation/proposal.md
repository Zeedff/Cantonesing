# Proposal

## Why

CantoneSing 需要一个可测试、可移植的核心，而不是把歌词解析、粤拼标注和存储散落在 React 组件里。先把领域模型、端口、粤拼适配器、IndexedDB 存储与歌曲用例做扎实，后续 UI、录音、音准和移动端才能只替换适配器而不推倒重来。

## What Changes

- 建立六边形分层骨架：`domain`、`application`、`adapters`、`ui`、`app`，并用 dependency-cruiser + ESLint 约束依赖方向。
- 定义领域模型与端口：Song、LyricLine、Recording（line/full 范围）、RecordedClip（ArrayBuffer + MIME）、SongRepository、PronunciationDictionary、AudioRecorder、AudioPlayback、PitchAnalyzer、IdGenerator、Clock。
- 实现纯文本歌词解析（一行一句，处理 CRLF、空白行、稳定行 ID）。
- 接入 `to-jyutping` 作为 `PronunciationDictionary` 适配器，逐字输出粤拼与声调；标点/拉丁字母不标注。
- 实现 IndexedDB repository：songs、recordings、analyses（v1 空）、meta 四个 store；级联删除、同事务替换录音、ArrayBuffer + MIME 往返。
- 实现应用用例：创建/删除/列出歌曲、获取学习视图（含逐行标注）、保存/删除单句录音。
- 提供内存 fake 与分层测试；为后续 UI、录音和音准预留接口。

**不在本次范围：** UI 页面、真实录音适配器、播放适配器、整段录音、LRC、音准分析、移动端打包。

## Capabilities

### New Capabilities

- `lyrics-import`: 纯文本歌词解析与行模型。
- `jyutping-annotation`: 逐字粤拼标注、声调拆分、未知字符处理。
- `local-persistence`: 歌曲/录音/分析的本地 IndexedDB 持久化与级联规则。
- `song-library`: 创建、列出、删除歌曲及学习视图的应用用例。

### Modified Capabilities

（无；这是首批能力。）

## Impact

- 新增 `src/domain`、`src/application`、`src/adapters` 与测试 fake。
- 新增依赖：`to-jyutping`、`idb`；开发期使用 `dependency-cruiser`、`fake-indexeddb`、Vitest。
- 不新增后端、网络请求或用户账号；录音仍只存本地。
- 后续 `v1-library-ui`、`v1-lyrics-ui`、`v1-recording` 将复用这些端口与用例。

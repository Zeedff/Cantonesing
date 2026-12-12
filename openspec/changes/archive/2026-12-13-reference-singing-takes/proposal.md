# Proposal

## Why

v0.4 只能听原声和跟唱，不能把自己的声音录下来。用户希望像卡拉 OK 一样边听原声边录，并在回放时选择“人声 + 原声”或“只听人声”。有了 LRC 后，也希望逐句听原声片段、逐句录/放自己的声音。

## What Changes

- 跟原曲页新增整段跟唱录音（最长 5 分钟，一首歌一条，可重录/删除）。
- 每句歌词新增原声片段试听、跟唱回放、逐句录音/重录（最长 60 秒）。
- 跟原曲页每句新增“标准”按钮，播放与学习页一致的标准粤语读音；无需先导入原声/LRC。
- 标准读音使用独立播放器，避免覆盖原声音乐或跟唱回放的进度与状态。
- 逐句录音与学习页共用同一条 `line` 录音；跟原曲页重录会替换学习页该句录音。
- 新增双轨回放：人声 + 原声同时播放，原声有 0–100% 音量滑杆和静音；关闭原声只听人声。
- 录音保存同步锚点与开头跳过时长，回放时对齐原声；学习页回放同步跳过麦克风启动延迟。
- IndexedDB v3：`Recording` 增加可选 `referenceSync` 与 `reference-full` scope；无新 store，补迁移测试。
- 更换原声或时间轴后保留旧录音，但提示可能失步。
- 退役旧的独立“整段录制”页面、学习页入口、`/full-recording` 路由和导出入口；已有 `scope=full` 整段录音保留在 IndexedDB，不再展示。整段录音由跟原曲页的“跟唱 take”取代。
- 学习页与跟原曲页顶部增加“清除本歌全部录音”，确认后原子删除逐句/整段/跟唱录音及分析；歌曲、歌词、原声与 LRC 保留。
- 学习页每行的“播放整行标准读音”按钮移到歌词同一行、歌词前方。
- 不导出跟唱混音，不做音准比对，不消除外放串音（建议耳机）。

## Capabilities

### New Capabilities

- `reference-singing-takes`: 跟原声录制整段/逐句人声，并以双轨方式回放。

### Modified Capabilities

- `local-persistence`: 记录同步元数据、`reference-full` scope、数据库 v3。
- `line-recording`: 跟原曲页录制的逐句 take 与学习页共用，并按同步信息跳过开头。

## Impact

- Domain/application：`ReferenceSync`、`reference-full`、save 用例。
- Adapters：IndexedDB v3、`HtmlLayeredPlayback`、保留 sync。
- UI：跟原曲页录音/回放控制、逐句动作、音量/静音。
- 文档：ADR 0004、STATUS/DEVELOPMENT_PLAN/CHANGELOG/README。

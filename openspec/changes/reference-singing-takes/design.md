# Design

## Context

跟原声录音需要同时做三件事：播放原声、录麦克风、之后把两条音轨对齐。对原声做混音转码会失去“关闭原声只听人声”的无损切换，因此保存原始人声，回放时用两条 `HTMLAudioElement` 分层播放。逐句录音必须与学习页共用，否则同一句会出现两份互相矛盾的录音。

## Decisions

- `Recording` 增加可选 `referenceSync: { startMs, vocalSkipMs, referenceTrackUpdatedAt }`，新增 `scope: { kind: 'reference-full' }`。逐句跟唱使用现有 `line` scope；整段跟唱一首一条。
- 复用 `recordings` store，不新建 store；IndexedDB 升到 v3（additive value shape，无结构变更），补 v2→v3 迁移测试和 ADR 0004。
- 录音流程：先启动麦克风，成功后记录开始时间；再播放原声的 pre-roll（1.5 秒），原声真正开始时记录时间；`vocalSkipMs = 原声启动延迟 + pre-roll`。保存原始录音，不转码；回放时人声跳过 lead-in，原声从锚点开始。
- 逐句录音通过 `saveLineRecording` 保存并携带 sync，因此更新学习页同一句；学习页回放也使用 `startAtMs = vocalSkipMs`。
- 新增 `LayeredPlayback` 端口：`vocal` 与可选 `backing` 两层，统一时间轴；`play/pause/resume/seek`、原声音量/静音、进度订阅。`HtmlLayeredPlayback` 用两个 audio 元素和 object URL，静音只设 volume 0，保持轨道持续对齐。
- UI 的置顶播放器保留原声模式，并增加整段/逐句共用的 take bar；逐句动作放在歌词行下方，避免嵌套按钮。原声片段播放到 timing end 自动停止。
- 跟原曲页增加独立的 pronunciation playback adapter 用于逐句标准读音，避免复用原声/双轨播放器时覆盖进度条和 active line；UI 在标准读音与音乐/跟唱/录音之间保持单活动。标准读音不要求存在参考音或 LRC。
- 所有播放/录音互斥；录音中离开需确认并取消。
- 退役旧的独立整段录制：删除学习页入口、路由、页面/控制条和测试；保留 `RecordingScope.full` 与已有字节以兼容旧数据，不迁移、不删除。新整段录音只存在跟原曲页，带原声与 sync。
- 清除录音使用新增 repository 原子操作 `deleteRecordingsForSong`，在一个事务内删除该歌 recordings 与 analyses；不删除歌曲、referenceTracks 或音频。学习页与跟原曲页都在内容顶部提供当前歌曲的批量清除，避免全局误删，也避免用户滚到页尾。
- 标准行按钮从 controls 移到 index 与 lyrics 之间的独立网格列，保持 44px 触控尺寸；controls 仍在歌词下方，录音/重录/停止按钮作为 controls 的第一个（最左）按钮；controls 从标准按钮所在列开始，并用 -6px 抵消 56px 录音按钮与 44px 标准按钮的半径差，使两者圆心对齐。

## Risks

- 两个 HTMLAudio 同时启动有毫秒级偏差；可接受，不做 Web Audio 解码混音。
- 自动播放策略可能阻止录音后的原声启动；失败就取消本次录音并提示，不保存。
- 外放会让麦克风收进原声；界面提示戴耳机，不做回声消除。
- 更换原声后旧 sync 可能失效；保留录音并提示重录，不自动删除。
- 逐句录音含 lead-in 数据但回放会跳过；显示时长按可听部分计算。

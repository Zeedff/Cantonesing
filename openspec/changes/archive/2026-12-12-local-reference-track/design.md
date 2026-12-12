# Design

## Context

参考音可能为 10–100 MB，不能放进学习页 DTO，也不能在每次播放时复制进 React 状态。LRC 是用户可选提供的纯文本，格式差异大，解析与对齐必须是可单测的纯函数。UI 不允许直接使用 `File`/`FileReader`、IndexedDB 或 `HTMLAudioElement`。

## Decisions

- 每首歌最多一条 `ReferenceTrack`，以 `songId` 为主键；替换时覆盖，保留第一次的 `createdAt`。
- IndexedDB 升到 v2，`upgrade` 必须按 `oldVersion` 分段创建 store；`referenceTracks` 无索引。删除歌曲时在同一事务删除参考音。
- `hasReferenceTrack` 用 `count` 查询，学习页只拿布尔值，不加载音频字节。
- LRC 解析放在 `domain/lyrics`：标准时间戳、最多三位小数、同一行多标签、BOM/CRLF、`offset`（正值让歌词更早）、增强词标签与元数据。空文本行忽略。
- 对齐以标准化文本精确匹配（NFKC、去空白、去标点、忽略大小写），按顺序消费重复歌词；完全无法匹配但行数相同时按序号回退。未匹配 LRC 行不生成 timing。
- `AudioPlayback` 是唯一的播放端口，扩展 `pause/resume/seek/getCurrentTimeMs/getDurationMs/subscribeProgress`；不新增第二个播放器，保持单活动音频。
- `LocalFilePicker` 端口返回已读的 `ArrayBuffer`/文本；浏览器适配器负责 `<input type=file>`、上限校验与取消。
- 新增页面，不把播放器塞进学习页；导航离开时共享播放器 stop。

## Risks

- 浏览器不支持用户音频编码：只提示无法播放，不转码。
- 100 MB 文件可能触发配额：保留单一参考音，错误映射为存储错误。
- LRC 简体/繁体、翻译行、重复段：尽力对齐并提示未匹配，不改歌词。
- 老标签页阻塞 v2 升级：沿用现有 storage error 提示刷新。
- 自动滚动打断阅读：仅在 active line 改变时滚动，手动滚动后暂停自动滚动，直到再次播放/seek。

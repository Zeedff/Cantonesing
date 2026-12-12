# Proposal

## Why

M4–M6 已经实现了歌曲库、逐字粤拼学习页与按句录音/回放，但这些用户可见行为还没有进入 OpenSpec。把它们补成行为规格，后续改 UI、换移动端适配器或加音准时，才能分清“行为契约”与“实现细节”。

## What Changes

- 记录歌曲库界面的空状态、新建歌曲对话框、歌曲列表与删除确认。
- 记录学习页的歌词加载、逐字 Ruby、声调数字/颜色、六声调图例、进度与整段录制占位。
- 记录按句录音/停止/回放/重录/删除、权限错误、60 秒自动停止、单录音与单播放协调。
- 不改变现有实现，只补齐规格、设计与任务记录。

## Capabilities

### New Capabilities

- `song-library-ui`: 歌曲库空状态、创建、列表与删除确认。
- `lyrics-study-view`: 学习页的歌词标注、声调图例、进度与未知字表现。
- `line-recording`: 按句录音、回放、重录、删除与错误反馈。

### Modified Capabilities

（无；现有 foundation 规格不变。）

## Impact

- 规格覆盖 `src/ui/pages`、`src/ui/components`、`src/adapters/audio`、`src/ui/hooks`。
- 不新增依赖或运行时行为；测试维持在 36 个通过。

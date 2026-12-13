# Proposal

## Why

数据缓存解决了切换时重新读取的问题，但原曲播放器仍随原曲跟唱页面卸载而停止。用户希望共享工作区能保留播放状态，切换 tab 只替换正文。

## What Changes

- 增加 `/songs/:songId` 路由级 `SongWorkspaceLayout`，在逐句跟读/原曲跟唱之间保持挂载。
- 参考音原曲播放器提升到该 layout，并使用独立的 `referencePlayback` 适配器，避免与逐句跟读的主播放器互相覆盖状态。
- 原曲跟唱页使用 layout 提供的播放器；离开到逐句跟读时原曲继续播放。
- 逐句跟读页顶部底部显示紧凑的“原曲后台播放” mini bar（播放/暂停、时间、停止），并为正文预留高度。
- 逐句跟读开始录音/标准音/回放前停止原曲；保持单活动音频。
- 只共享原曲播放器；跟唱 take 播放与录音仍属于原曲跟唱页。

## Capabilities

- `reference-singing-takes`: 原曲播放跨模式保持，并在逐句跟读提供后台控件。

## Impact

- App 路由、AppServices（新增 `referencePlayback`）、createServices/testServices
- 新增 `SongWorkspaceLayout` + mini player
- ReferenceTrackPage、SongPage、usePronunciation
- tests、UI_MAP、STATUS、plan、CHANGELOG

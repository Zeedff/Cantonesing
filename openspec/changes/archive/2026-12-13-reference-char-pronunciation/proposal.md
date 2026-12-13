# Proposal

## Why

逐句跟读页可以点字听标准粤拼，原曲跟唱页目前整行只能跳转/按整行“标准”播放，无法在跟原唱时点某个字听发音。用户希望原曲跟唱也支持逐字标准读音。

## What Changes

- 原曲跟唱的歌词正文从“整行按钮”改为可交互的 `JyutpingText`。
- 点击有读音的汉字播放该字的标准 Jyutping 读音，使用现有 pronunciation service 和设置。
- 行右侧的时间变成“跳到本句”按钮，保留原有点击跳转能力。
- 逐字播放在录音/保存/导入时禁用；与标准整行/原声/跟唱/录音保持单活动。
- 没有 LRC 也可点字发音；只有原声片段需要 LRC。

## Capabilities

- `reference-singing-takes`: 增加原曲跟唱的逐字标准读音行为。

## Impact

- `ReferenceTrackPage`、`ReferenceTrackPage.module.css`、页面测试、UI_MAP。

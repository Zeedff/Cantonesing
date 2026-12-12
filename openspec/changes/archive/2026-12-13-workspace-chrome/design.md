# Design

## Layout

```text
┌──────────────────────────────────────────┐
│ ← 歌曲库   歌曲名                    ⋯   │  sticky
│ [ 逐句跟读 ] [ 原曲跟唱 ]                │
└──────────────────────────────────────────┘
                 歌词滚动
┌──────────────────────────────────────────┐
│ 原曲播放 / 跟唱控制（仅原曲跟唱且已导入） │  fixed dock
└──────────────────────────────────────────┘
```

- `WorkspaceMenu` 是两页共用的 `<details>` 菜单，trigger 44px；点击菜单项后关闭，点击外部关闭。
- `settings` 在两页都打开 `PronunciationSettingsDialog`；参考页新增该状态。
- 清除按钮仍在确认弹窗后才执行；菜单项在录音数为 0 时禁用。
- 模式切换 tabs 在录音/保存/导入阶段 disabled；避免 `useRecorder` unmount cancel 丢录音。
- 参考页 player + `ReferenceTakeBar` 移入 fixed bottom dock；用 `ResizeObserver` 同步 `--dock-height`，main 增加等量 padding，避免遮住末尾歌词。
- header 只保留标题/tabs/menu；声调图例移到正文底部。
- 本次不提升播放状态到跨 tab 的共享层；切 tab 仍会停止当前音频，但不会再丢录音。

## Mobile baseline

- `index.html` 加 `viewport-fit=cover`、`interactive-widget=resizes-content`、浅/深色 theme-color。
- global 加 tap highlight、touch-action、控件 user-select、overscroll-behavior。
- range input 高度至少 44px，thumb 保持视觉细但触控更大。
- 所有改动仍以 320/375 为验收尺寸。

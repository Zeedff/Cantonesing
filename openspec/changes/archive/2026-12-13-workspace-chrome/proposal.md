# Proposal

## Why

用户审查发现：顶部 sticky 区域越来越厚，歌词被挤出屏幕；清除录音、设置、声调说明占据正文；切 tab 时录音还可能被取消。需要把歌曲工作区收成“薄的顶栏 + 可用的底部播放器 + 顶部更多菜单”。

## What Changes

- sticky 顶栏只保留：返回歌曲库、歌曲名、`逐句跟读｜原曲跟唱` tabs、右侧“更多”菜单。
- 原曲播放器 + 跟唱控制条从 sticky header 移到 **底部 dock**（fixed，含 safe-area；根据实际高度给正文留空间）。
- “更多”菜单统一提供：发音设置、清除本歌全部录音（显示数量，0 时禁用）。两个模式都可用。
- 移除正文里的大块“录音管理”卡片；清除入口仍在顶部菜单。
- 录音/保存/导入中禁用模式 tabs，防止切换导致未保存录音被取消。
- 声调图例从歌词上方移到页面底部帮助区。
- 增加移动端基础：`viewport-fit=cover`、浅/深色 `theme-color`、全局 tap highlight、`touch-action: manipulation`、控件 `user-select:none`、range 44px 触控高度。
- 不在本次范围：跨 tab 保持播放、歌词纸面化、歌曲库视觉重做。

## Capabilities

- `workspace-chrome`: 共享顶栏、底部播放 dock、更多菜单、tab 录音保护。
- `lyrics-study-view`: 清除入口改为工作区菜单；设置不再埋在页尾。
- `reference-singing-takes`: 清除入口改为工作区菜单；播放器移到底部 dock。

## Impact

- 新增 `WorkspaceMenu`、底部 dock 样式、reference 页设置弹窗。
- 修改两页 header/main、练习 tabs、清除/设置入口、移动端全局样式与测试/文档。

# Proposal

## Why

用户希望把每首歌的整段录音保存到本机，但明确只支持“整段”导出：不导出逐句录音、不做批量备份、不做导入恢复。这样范围小且直接满足“保存自己的完整版本”的需求。

## What Changes

- 在整段录制页增加“导出整段录音”按钮。
- 直接下载录音的原始字节与真实 MIME 类型（通常 WebM/Opus；Safari 录音可能是 MP4/AAC），不做二次压缩/转码。
- 文件名用歌曲标题 + “整段录音” + 实际扩展名，做跨平台非法字符清理。
- 不做逐句录音导出、全库备份、导入/恢复。
- 通过 `FileSaver` 端口 + 浏览器适配器实现，UI 不直接操作下载 API。

## Capabilities

### New Capabilities

- `full-recording-export`: 导出当前歌曲的整段录音原始文件。

### Modified Capabilities

（无。）

## Impact

- 新增 `FileSaver` 端口、`BrowserFileSaver` 适配器、`exportFullRecording` 用例。
- 整段录制页增加导出按钮与下载提示；无数据库变更。

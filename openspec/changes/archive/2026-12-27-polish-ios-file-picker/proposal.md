## Why
用户在 iPhone 真机上打开「原曲跟唱」导入面板后，「我的 iPhone」中的本机 MP3 和 LRC 均呈灰色，无法点选。

## What Changes
iOS 原生壳的两个导入入口都允许先选取本机文件，由应用校验文件。Android 和网页保留类型筛选。保持大小限制、时间戳校验和本地存储，不改播放器、不增加权限或云端服务。

## Capabilities
### Modified Capabilities
- reference-track 增加 iOS 选取和误选反馈。

## Impact
BrowserFilePicker、应用装配、回归测试和移动端验收记录。

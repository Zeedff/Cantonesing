## Why
build 3 真机录音、跟唱和重启保留可用，但耳机回放人声仅左侧可听，「原曲跟唱」拖动原声音量无效。
## What Changes
在 iOS 回放时把录音人声送到左右两侧，原声独立调节。既有录音无需重录，原曲保留声道。
## Capabilities
### Modified Capabilities
- reference-singing-takes 增加耳机回放和实时音量回归场景。
## Impact
音频适配器、iOS 装配、回归测试和文档。无新增权限，不修改存储格式。

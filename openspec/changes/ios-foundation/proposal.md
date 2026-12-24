## Why

在 Ubuntu 开发、Windows 连接 iPhone 的环境中，先验证无需个人 Mac 的真机构建和安装路径。沿用一条主分支，保持 Android v0.8.0 可发布。

## What Changes

- 在临时分支加入 Capacitor 8 iOS 工程、麦克风说明和唱片品牌资源。
- GitHub Actions 用 macOS 打包未签名的 iPhone 测试 IPA，提供校验值与验收清单。
- 暂不签名、不发布到商店、不改变练习流程或数据结构。音频兼容性以真机测试为准。

## Capabilities

仅增加构建和验证路径，用户交互沿用现有规格。skip_specs: true

## Impact

涉及 ios/、构建脚本、CI、移动端装配和文档。Android 流程保持独立。

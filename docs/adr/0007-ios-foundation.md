# ADR 0007 · iOS 真机测试构建

2026-12-25，采用。延续 [ADR 0006](0006-mobile-shell.md) 的共享 Web 架构。

## 背景

开发机使用 Ubuntu，测试手机连接 Windows。需要验证无需本地 Mac 的构建路径，保留现有 Android 发布流程。

## 决策

- 一个仓库和长期主分支，Android 与 iOS 原生工程各自构建。产品版本跟随 package.json，平台构建号独立。业务代码和 IndexedDB v3 不变。
- 使用 Capacitor 8 的 Swift Package Manager 模板。部署目标暂设 18.4，依据 [WebKit 的 Ogg Opus 支持说明](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/)。Swift tools 6.0 支持生成的 iOS 18 包配置。2026-12-28，用户确认测试用 iPhone 的离线标准发音正常。
- GitHub macOS 运行器生成未签名的真机 Release IPA。个人签名在测试者设备侧完成。CI 只读仓库，并限时保存测试包和校验值。

## 后果

当前测试不涵盖 App Store 上架、系统备份保证或原生音频替换。后续构建按 [真机清单](../MOBILE.md#ios-测试构建) 回归安装、跟唱同步和本地持久化。若 WKWebView 能力不足，沿现有端口与适配器边界单独立项。

## Why
用户希望同时取得三端安装包，并保留已经通过真机验收的 iOS 构建。单独标注未签名测试包，便于用户区分安装要求，也能让 Android 用户继续从最新稳定版更新。
## What Changes
发布 Android 0.8.1（versionCode 10）和网页自部署 ZIP。独立发布 iOS 0.8.0 build 6 未签名预览包并注明需自行签名。更新下载页、项目首页、校验值及发版记录。
## Capabilities
仅涉及发行包和下载入口，应用行为与数据结构保持不变。skip_specs: true
## Impact
版本元数据、构建、GitHub Releases、GitHub Pages、Gitee 源码镜像和文档。

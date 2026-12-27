## Context

共享 React 与 dist，原生壳分目录维护。当前只有 Android 发布链，Ubuntu 无 Xcode。

## Decisions

- 使用 Capacitor 8 同版本的 Swift Package Manager 模板。现有浏览器适配器负责录音、存储和文件导入，硬件返回键监听只在 Android 注册。
- 第一轮将部署目标设为 iOS 18.4，覆盖现有 Ogg Opus 音节库所需的 WebKit 版本。保留产品版本号，独立标记测试构建。不要更改 Android 签名和版本。
- 分支推送触发首次构建，合并后保留手动入口。真机 Release 使用 iphoneos、禁用签名，从 IPA 直接检查 arm64 Mach-O 头，校验主程序、资源和 Payload 结构。仅上传测试制品，禁止使用个人凭据或发布标签。
- 在 Windows 宿主机或通过 USB 直通 iPhone 的 Ubuntu 虚拟机上单独签名。安装、启动、跟读、跟唱和重启保留需用户真机确认，记录失败点后按需修复。回滚可直接停止该分支构建。

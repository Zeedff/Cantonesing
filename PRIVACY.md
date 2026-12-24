# CantoneSing Privacy Policy / 隐私政策

Effective: 2026-12-13 · Applies to CantoneSing 0.8.0 and later.

CantoneSing is local-first. It has no account system, no backend, no analytics, no advertising, and no crash-reporting SDK. The developer does not receive your songs, lyrics, recordings, or imported audio.

## 中文

### 数据保存在哪里

- 歌曲、歌词、逐句录音、整段跟唱、原声参考音、LRC 时间轴和发音设置保存在你设备的浏览器 IndexedDB / localStorage 中。
- Android 版使用 WebView 的本地存储，并关闭了 Android 云备份（`allowBackup=false`），因此这些数据不会被自动上传到 Google 或厂商云。
- iOS 测试版使用 WKWebView 本地存储。系统备份行为仍待真机验证，请仅使用测试素材。
- 卸载应用、清除站点数据或在应用内删除歌曲/录音，会删除对应数据，且无法恢复。

### 网络请求

- 默认情况下，应用完全离线运行。粤拼词典和离线音节库都随应用提供，不发起网络请求。
- 只有当你主动配置自己的 Azure Speech key，并选择“自然语音”播放整行时，应用才会把**该行歌词文本**发送到 Microsoft Azure 语音服务，用于合成语音。你的录音、原声文件和歌曲库不会上传。
- Azure key 和区域只保存在本机浏览器存储中；你可以随时在“发音设置”里清除。
- Microsoft 对这些请求的处理受其隐私声明约束：<https://privacy.microsoft.com/privacystatement>。

### 我们不收集什么

- 不收集账号、姓名、邮箱、通讯录、位置、设备标识或使用统计。
- 不投放广告，不接入第三方分析或崩溃上报。
- 不出售、出租或共享用户数据。

### 网页版托管

如果你通过网页版使用 CantoneSing，托管服务商（例如 GitHub Pages）可能会像普通网站一样记录 IP 地址和访问日志。这是托管层面的日志，不由应用代码收集。Android APK 不经过该托管。

### 你的选择

- 不配置 Azure key 即可完全离线使用标准发音。
- 删除单条录音、清除本歌全部录音、删除歌曲，或清除浏览器站点数据/卸载应用。
- 导入的原声和 LRC 必须是你有权使用的文件。

### 联系方式

隐私问题请通过项目仓库的 Issues 联系（见 README 中的源码链接）。请不要在公开 Issue 中粘贴歌词、录音或个人敏感信息。

## English

### Where data lives

- Songs, lyrics, per-line recordings, full takes, imported reference audio, LRC timelines, and pronunciation settings are stored in your device's browser IndexedDB/localStorage.
- The Android build uses WebView local storage and disables Android cloud backup (`allowBackup=false`), so this data is not uploaded to Google or vendor clouds.
- The iOS test build stores data in WKWebView. System backup behavior still needs device verification. Use sample data only.
- Uninstalling the app, clearing site data, or deleting a song/recording in the app removes the corresponding data permanently.

### Network requests

- By default the app runs fully offline. The Jyutping dictionary and offline syllable bank ship with the app and make no network requests.
- Only if you configure your own Azure Speech key and choose natural-voice playback for a whole line does the app send **that line's text** to Microsoft Azure Speech for synthesis. Your recordings, reference audio, and library are not uploaded.
- The Azure key and region stay in local browser storage and can be cleared in 发音设置.
- Microsoft's handling of those requests is governed by its privacy statement: <https://privacy.microsoft.com/privacystatement>.

### What we do not collect

- No accounts, names, email addresses, contacts, location, device identifiers, or usage analytics.
- No advertising, third-party analytics, or crash reporting.
- We do not sell, rent, or share user data.

### Web hosting

If you use the hosted web version, the hosting provider (for example GitHub Pages) may log IP addresses and requests like any website. Those are hosting-level logs, not data collected by the app. The Android APK does not involve that host.

### Your choices

- Use standard pronunciation fully offline without configuring an Azure key.
- Delete a recording, clear all recordings for a song, delete a song, or clear site data/uninstall the app.
- Only import reference audio and LRC files you have the right to use.

### Contact

For privacy questions, use the project repository's Issues (see the source link in the README). Please do not paste lyrics, recordings, or sensitive personal information into a public issue.

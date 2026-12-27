# CantoneSing Status

## 三端联合发布 · 2026-12-28

- Android 0.8.1（versionCode 10）与网页自部署 ZIP 已构建。iOS 沿用已验收的 0.8.0 build 6（提交 `5e7fe95`），未签名。工程版本同步到 0.8.1 供后续构建使用。
- pnpm verify（169 项测试）、pnpm check:spec（23 项）、3 项 IPA 校验器测试通过。APK 正式签名证书与 build 9 一致，两个新包分别核对 5,369 个网页文件。WebKit 验证下载页和以 dist 为站点根目录的网页包在 320、375、1280 像素下加载且无横向溢出。
- 已发布 [Android 与网页版 0.8.1](https://github.com/Zeedff/Cantonesing/releases/tag/v0.8.1)（最新稳定版，提交 `5d71eae`）和 [iOS 0.8.0 build 6](https://github.com/Zeedff/Cantonesing/releases/tag/ios-0.8.0-build.6)（预发布）。从 GitHub 匿名下载了全部三个包和两份校验文件，SHA-256 均与本地一致。Gitee 已镜像源码与标签，下载链接指向 GitHub。旧版 v0.8.0 保留。
- [GitHub Verify](https://github.com/Zeedff/Cantonesing/actions/runs/52140525014) 和 [Pages 部署](https://github.com/Zeedff/Cantonesing/actions/runs/52140734869) 通过。已核对[下载页](https://zeedff.github.io/Cantonesing/)与二维码和本地文件逐字节一致。后续从 master 手动发布下载页。联合发布变更已归档，归档后 pnpm check:spec 通过（22 项）。
- 下一轮收集实际使用反馈。Android build 10 尚未实机覆盖测试，iOS 系统备份恢复待验证。

## iOS 首轮真机验收完成 · 2026-12-28

- 用户确认离线粤语标准发音正常，覆盖升级后歌曲、原曲和录音均保留。结合此前导入、播放、跟唱及耳机回放结果，`ios-foundation` 全部 7 项任务完成，当前验收包为 0.8.0（build 6）。
- 已归档 `ios-foundation`。pnpm verify（169 项测试）、3 项 IPA 校验器测试及归档后 pnpm check:spec（22 项）通过。再次核对 build 6 安装包的 SHA-256、arm64 主程序和 5,358 个离线音节。
- `master` 已快进合并 `feat/ios-foundation` 的 13 个提交（截至 `aabb4d1`）。Android 与 iOS 共用主分支，沿用各自的打包流程。应用源码、原生工程及构建脚本与验收包 build 6 的提交 `5e7fe95` 一致。合并后 pnpm verify（169 项测试）、pnpm check:spec（22 项）和 IPA 校验均通过。系统备份与恢复仍未实测，TestFlight 和 App Store 分发不在本轮范围内。

## iOS 耳机回放 · polish-ios-headphone-playback

### 第二轮

- 用户更正确认上次调整后仍只有左耳能听到录音人声。复测时 Ubuntu 未连接手机，无法独立确认已安装的构建号。第一轮图内测量不足以确认耳机实际输出。
- iOS 播放前解码录音副本，输出临时双声道 PCM WAV。每帧左右写入同一采样，单侧有声时保留有效侧的音量。媒体元素直接播放该副本，原曲仍独立调节增益。无法解码时回退到第一轮方案，切换或停止后丢弃迟到的结果。原始录音和数据库不变。
- pnpm verify（167 项测试）、pnpm check:spec（24 项）、iOS 同步和 Android 离线调试包构建通过。桌面 WebKit 模拟 iOS，逐帧比对逐句和整段播放器实际收到的临时 WAV，AAC 测试录音的 530,229 帧左右一致。320、375、1280px 下 MP3 原声 100% → 30% → 静音 → 恢复通过。另测左侧有声 WAV、WebM Opus 与单声道 WebM Opus。[build 5](https://github.com/Zeedff/Cantonesing/actions/runs/52134721166) 编译通过，仅包含人声调整，不作为本轮验收包。
- 用户补充确认 iPhone 上逐句和跟唱均只有左耳人声，且跟唱原声调回 100% 仍无声。按 [ADR 0008](adr/0008-ios-headphone-playback.md) 调整原声播放。桌面 WebKit 测试禁用旧媒体元素音源，三种宽度下原声 100% → 30% → 0% → 100% 后双侧峰值均恢复，暂停跳转后恢复，关闭后无残留。pnpm verify（169 项测试）、pnpm check:spec（24 项）及 iOS 同步通过。
- [build 6](https://github.com/Zeedff/Cantonesing/actions/runs/52135729353) 从 `5e7fe95` 构建并下载到 Ubuntu，两个修复都在此包。ZIP、IPA、arm64、5,358 个音节通过校验，5,370 个前端文件与本地同步目录一致，仅离线库署名文件有已知差异。IPA SHA-256 为 `1fe94ac41f41a4727d0b4bcb2eb5e90cc0ae5a57d422e1310aa2d0a2b1a6390b`。Android 离线调试包构建通过。
- 桌面 WebKit 并行跑构建检查时两次超时，原因未确定。单独重跑三种宽度、同窗口连续三次和 5 分钟录音与原曲的加载及跳转均通过。
- 2026-12-28，用户在 build 6 测试后确认 iPhone 双耳均能听到录音人声。跟唱原声从 100% 调至 0% 可静音，再调回 100% 可恢复。两项真机验收通过，已归档。pnpm verify（169 项测试）及归档后 pnpm check:spec（23 项）通过。

### 第一轮

- 用户确认 build 3 可以录音跟唱，重启后数据保留。有线耳机回放时，原曲双耳正常，录音人声偏左，拖动原声音量无效。
- iOS 逐句回放和跟唱回放共用按需创建的 Web Audio 上下文。人声居中输出，原声保留立体声并单独调节增益。已有录音字节、时间轴、独立原曲播放器和存储结构保持不变。
- 桌面 WebKit 模拟 iOS，用单侧信号的 AAC 录音与立体声 MP3 检查 320、375、1280px 下的整段回放。原声 100% → 30% → 0% → 100% 时人声左右峰值均为 0.25，原声左右峰值从约 0.121/0.243 降到 0.036/0.073，再静音并恢复。无横向溢出。WAV 对照也通过。
- pnpm verify（160 项测试）、pnpm check:spec（24 项）、iOS 同步及 Android 离线调试包构建通过。375px 逐句播放器首次播放、暂停恢复和重播的双耳峰值均为 0.25。
- [iOS build 4](https://github.com/Zeedff/Cantonesing/actions/runs/52082637957) 从 `da114f4` 构建成功，已下载并验证 ZIP、IPA、arm64 主程序与 5,358 个离线音节。与本机 iOS 同步目录比对，5,370 个文件一致，另有离线库署名文件沿用 build 3 的缓存差异。IPA SHA-256 为 `9045bf58447a8cdd190c159e491fedf3f4e718d8d925a4e4d192c4c609c5a361`。本轮未通过用户听感验收，见第二轮。

## iOS 本地文件选择 · polish-ios-file-picker

- 用户反馈 build 2 中「我的 iPhone」内的 MP3 和 LRC 显示灰色。仅在 iOS 原生壳取消系统预筛，选择后校验类型、时间戳与大小。保留原有 Android 和网页筛选。
- pnpm verify（157 项测试）、pnpm check:spec（24 项）、iOS 同步通过。WebKit 模拟 iOS 平台，在 320、375、1280px 下使用文件替身检查选择、取消、误选和时间轴保存。WebKit 测试不包含 iPhone 系统「文件」界面。Android 调试 APK 构建通过，5,369 个网页资源与本机 iOS 同步目录一致。
- [iOS build 3](https://github.com/Zeedff/Cantonesing/actions/runs/51725036592) 已从 `2e5247d` 构建。ZIP、未签名 IPA、arm64 主程序、5,358 个音节和前端资源校验通过。IPA SHA-256 为 `bd942a6525cd3d07727b89843d907c63d90bb5b5910e4ba315598ede6bd0a48f`。
- 2026-12-27，Ubuntu 虚拟机通过 USB 配对并读取到已安装的 0.8.0（build 3）。用户在 iPhone 的「原曲跟唱」确认「我的 iPhone → 歌曲」中的 MP3 和 LRC 均可选择，保存参考音、播放和逐句高亮正常。此项已归档。复跑 pnpm verify（157 项测试）及归档后 pnpm check:spec（23 项）均通过。
- 另用 build 3 的网页资源在桌面 WebKit 模拟 iOS，导入磁盘上的静音 MP3 和两句 LRC。320、375、1280px 下两个入口都没有类型筛选，保存、播放、切换高亮和宽度检查通过。

## iOS 测试工程 · ios-foundation

- `feat/ios-foundation` 基于 v0.8.0，沿用产品版本与 Android 发布渠道。新增 iOS 18.4+ 工程及 GitHub macOS 未签名 IPA 构建。操作见 [MOBILE](MOBILE.md#ios-测试构建)。
- Ubuntu 已通过 iOS 同步、5,358 个音节检查、图标与启动图检查、3 项 IPA 校验器测试、actionlint、pnpm verify（150 项测试）、pnpm check:spec（23 项）和 Android 离线 assembleDebug。
- 首次 Xcode 26.6 编译成功，修复构建后架构检查并加上 x86_64 拒绝测试。[GitHub Actions build 2](https://github.com/Zeedff/Cantonesing/actions/runs/51640834142) 使用 macos-26-intel 和 Xcode 26.6，从 `d2bb7b2` 生成未签名 iPhoneOS arm64 包。版本 0.8.0 (2)，最低 iOS 18.4。
- 已下载并校验 ZIP 和 IPA。IPA SHA-256 为 `72705ee94379e6072c6eeb18a720c26e57005c4a22ac05f56bb87e3e43631ae2`，本机副本位于 `ios/App/output/build-2/`。CI 已逐文件比对 dist。本机与 CI 共有 5,368 个相同文件，另一个为离线库署名，本地旧缓存为 ATTRIBUTION-README.md，CI 使用 ATTRIBUTION.txt，已核对来源和许可。
- build 2 已安装并启动，build 3 的文件导入验收见上。录音跟唱、重启保留、双耳人声和原声音量恢复已通过。CI 有旧版 Actions 的 Node 20 运行时弃用提示，构建已通过。

## v0.8.0 发布构建 · build 9 · 2026-12-25

- `polish-library-about` 按用户选择的 C 方案将页脚改为两行。第一行是作者和邮箱，第二行是版本和「关于与隐私」。展开可查看录音说明、粤拼来源、许可和链接。
- WebKit 离线组件检查覆盖空库和多首歌曲，320、375、1280px 下按回车展开、点击收起，无横向溢出。手机已从 build 8 覆盖安装，确认首页为两行，原有歌曲与录音进度保留。
- pnpm verify（150 项测试）、pnpm check:spec（22 项）通过。签名与前版一致，机内和本地 APK 的 SHA-256 均为 `f5bb7183fdc7a4795d595f4278f71e0250aeb36ebcd1ff625fe4e93451ff101a`。与 dist 核对了 APK 和网页包中的 5,369 个文件。目录为 `android/app/build/distribution/v0.8.0-build9/`。
- 已选定 build 9 作为 v0.8.0 的发布构建。发布前再次通过 pnpm verify、pnpm check:spec、签名验证、双包校验和逐文件核对。网页版 ZIP 的 SHA-256 为 `44200ed4c5c86a40171dfcb72e88e20089f4e33e4ea517b6143f795e0fed0821`。
- GitHub 和 Gitee 的带注释标签 `v0.8.0` 均指向 `28777bc`。[GitHub 正式版](https://github.com/Zeedff/Cantonesing/releases/tag/v0.8.0) 已公开。未登录下载 APK、网页包、SHA256SUMS.txt 均成功，三项 SHA-256 与本机一致。
- [下载页](https://zeedff.github.io/Cantonesing/) 已从 master 部署。已验证匿名访问、安装包链接和二维码解码。GitHub 与 Gitee 的仓库首页共用 GitHub APK 直链。Gitee 仅同步源码与标签，独立附件暂未上传。真机完整功能清单仍待核对。

## v0.8.0 早期候选版 · build 8 · 已被 build 9 替代

- `polish-library-layout` 调整歌曲库歌名、进度、操作和页脚。真机上单行歌名的卡片高度从约 667 降到 466 个屏幕像素，署名和邮箱同排，已录句数保留。练习页面无改动。
- 在离线 WebKit 测试中用模拟数据检查空库、长标题、三位数进度和待录入歌词。320px、375px、1280px 无横向溢出。修复 320px 新建歌曲和进度换行，并给手机预览添加回归提示。
- pnpm verify（150 项测试）与 pnpm check:spec（21 项）通过。APK、网页压缩包和 dist 的 5,369 个文件一致。已核对签名并保留数据覆盖安装，机内 APK 与本地产物的 SHA-256 均为 `5e69e2eb5d987179dcc84ae962ed0b45cd50aa473bb195b0c6514e3c4e03a273`。产物目录为 `android/app/build/distribution/v0.8.0-build8/`。
- 待用户视觉确认后归档。GitHub、Gitee 的发行版仍需登录，GitHub 匿名访问仍待确认。

## v0.8.0 早期候选版 · build 7 · 已被 build 8 替代

- `polish-library-contact` 在歌曲库版本信息下新增 Author 和 Email，公开署名和邮箱，支持复制及 mailto 链接。用户已确认 build 6 的原曲跟唱布局，两个练习页均未改动。
- 同签名覆盖安装后真机显示署名和地址并排居中，原有歌曲和录音计数保留。安装文件与本地 SHA-256 均为 `42f45cea03d8343ce6e624ec76fd1f791c9262de5df60ec09020e081091a62d1`。产物目录为 `android/app/build/distribution/v0.8.0-build7/`。
- pnpm verify（147 项测试）、pnpm check:spec（20 项）通过。APK、网页压缩包与 dist 的 5,369 个文件逐个相符。
- 待用户视觉确认，待补 320px、375px、桌面浏览器检查和真机邮件客户端跳转验证。GitHub、Gitee 发行版仍需登录，GitHub 仓库的公开访问待确认。

## v0.8.0 早期候选版 · build 6 · 已被 build 7 替代

- `polish-reference-lines` 针对手机原曲跟唱高亮句空白过多的反馈。≤480px 有时间标记的歌词把整句读音和时间戳移入操作行，序号避开高亮条。未对齐的歌词、桌面和底栏保持原布局。
- 已从 build 5 覆盖安装并启动，机内 APK 与本地 SHA-256 均为 `2104c53922494f4d762f1d409abd76acd0b3aa3cf0e061dba61e95abb5e93567`。本版目录为 `android/app/build/distribution/v0.8.0-build6/`。
- pnpm verify（145 项测试）与 pnpm check:spec（19 项）通过。真机旧版已录单行高亮约 525 像素，新版未录单行约 345 像素。用户已确认整体布局，待核对新版已录句和多宽度浏览器验证。公开发布仍需 GitHub、Gitee 登录。

## v0.8.0 早期候选版 · build 5 · 已被 build 6 替代

- `polish-reference-dock` 针对手机原曲跟唱底栏占屏约 42% 的反馈，将原曲控制和整段录音默认排成两行。「原曲」展开文件信息与管理操作。桌面保留左右分栏。
- 已在同一手机上覆盖升级至 build 5，确认启动、已存歌曲和录音计数。已核对正式签名和在机文件。当前产物目录 `android/app/build/distribution/v0.8.0-build5/`，APK SHA-256 为 `d62d3cb63d2a1083b6f74ac11b5afe013cafde8552ea0b3f4b27ec0621e6f818`。
- pnpm verify（含 143 项测试，其中原曲跟唱组件 20 项）、pnpm check:spec（18 项）均通过。浏览器未授权本地预览，待补 320px、375px、桌面检查和用户真机确认。GitHub 设备码已过期，Gitee 待登录，发行版和下载页尚未发布。

## v0.8.0 早期候选版 · build 4 · 已被 build 5 替代

- 已本地签名 build 4，包含最近四次手机适配、许可证、隐私政策、第三方署名和 5,358 个离线音节。签名证书与 build 3 一致，已核对 APK 和 dist 的全部文件。
- 产物位于 `android/app/build/distribution/v0.8.0/`，APK SHA-256 为 `233fbb498ac612d227b7cde256c148dff7dd432ea2bfa06c31b4f2e08cda0ef4`。
- 中文下载说明、正式版直链和下载页二维码已准备。GitHub 匿名访问返回 404，Gitee 发行版页公开且为空。两站 master 已同步至 `584053f`。发行版需要登录，下载页待浏览器检查。
- 真机已从 build 3 保留数据覆盖安装 build 4，旧签名核对成功，应用启动成功，麦克风授权保留。设备端 APK SHA-256 与本地产物一致。尚未验证已有数据、实际录音、导入和跟唱。
- 本地验证通过 `pnpm verify`（142 项测试）、`pnpm check:spec`（17 项）、Gradle 离线构建、apksigner 和 SHA-256 校验。下载页已检查静态链接和 SVG 结构。

## 近期打磨

- polish-reading-spacing：手机逐句跟读行高 2.2，操作行间距 4px。320、375、393、1280px 浏览器验证，verify（142 项测试）和 check:spec 通过，待用户视觉确认。

- polish-reading-type：逐句跟读手机端默认汉字 18px、粤拼 12px。375/393px 示例第二句单行，320px 均衡分行，桌面字号保持不变。pnpm verify（142 项测试）及 check:spec 通过。待用户视觉确认及真机验证。

- 逐句跟读打磨（polish-reading-layout）：标准和录音移至歌词下，手机字号随后由 polish-reading-type 调整，简化权限提示和两页顶栏。320、375、393 与桌面预览检查完成，pnpm verify（142 项测试）与 check:spec 通过。待用户视觉确认及真机录音验收。

- 手机预览打磨（polish-mobile-preview）：`pnpm dev:mobile` 可实时检查手机布局，已调整系统栏、歌曲库、创建弹窗及练习页。浏览器检查 320、375、1280，verify 141 项测试及 check:spec 通过。待用户视觉确认、Android 真机验收。

- 当前里程碑：**v0.8.0 发布工程** — 签名、版本、图标、CI、隐私政策与分发文档已落地；待新版真机验收、公开下载与发布
- 约束：代码/UI/行为改动必须在同一提交更新相关文档（`AGENTS.md` 的 “Documentation follows code”）。
- UI/动效 skills：用户级插件 `emil@emilkowalski` 1.0.0（MIT，22 skills，`/emil:*`；无 hooks/MCP/agents）。新会话重启后可用。
- 页面与叫法基准：`docs/UI_MAP.md`（歌曲库页 → “进入练习” → 歌曲工作区顶部“逐句跟读 / 原曲跟唱” tabs；避免“学习页”“跟原曲页”“整段录制页”等旧叫法）
- 发布基线：版本 0.8.0、Android `versionCode 6`；签名 keystore 在仓库外（`~/.local/share/cantonesing-mobile/keys/`）；见 `docs/RELEASING.md`。
- 签名 APK 已构建并验证：`android/app/build/outputs/apk/release/app-release.apk`，约 23 MB，包名 `com.cantonesing.app`，minSdk 24，证书 SHA-256 `7b1c2f1ac5db1269ca1f14c0a413ecf68e139e848122a249c1ae3cddd37bfad8`。

### v0.8 发布工程（当前）

- 正式签名：Gradle 读取 `ANDROID_KEYSTORE_*` 环境变量或忽略的 `android/keystore.properties`；release keystore 已生成，需双备份。
- 版本一致性：`pnpm check:version` 已纳入 `pnpm verify`。
- 品牌：唱片图标 + 自适应图标 + 11 张启动图；`scripts/generate-android-icons.py` 可重建。
- CI：`.github/workflows/verify.yml`、`release.yml`（可选 tag 自动发布 → 签名 APK + web zip + SHA256SUMS）、`pages.yml`（下载页）。
- 文档：`PRIVACY.md`、`CONTRIBUTING.md`、`SECURITY.md`、issue 模板、`docs/RELEASING.md`、`docs/DISTRIBUTION.md`。
- 歌曲库页脚：版本、MIT、源码、隐私链接；`LibraryPage.test.tsx` 覆盖。
- 仓库：GitHub `Zeedff/Cantonesing`、Gitee `zeedff/cantone-sing`；`master` + 历史 tags 已推送，GitHub 默认分支为 `master`。
- CI：GitHub Actions `Verify` 在 `master` 上通过（版本、类型、lint、140 tests、架构、构建、OpenSpec）；`Deploy download page` 因 Pages 未启用而失败，待开启。
- 已完成：
  - v0.1.0 歌曲库、逐字粤拼、按句录音/回放、本地持久化、Apple HIG 打磨
  - v0.2.0 jyutnet 离线标准发音 + 可选 Azure 自然语音 + 语速设置
  - v0.3.x 整段录制独立页面 + 原始格式导出（5 分钟上限；v0.5 已退役入口/页面/导出，旧数据保留）
  - v0.4.0 本机参考音 + 可选 LRC、原曲跟唱页、逐句高亮/seek/自动滚动（当时叫“跟原曲”）
  - v0.5 跟唱录音：整段与逐句都可在原声下录制；逐句录音与逐句跟读页共用
  - 双轨回放：人声 + 原声同时播放，原声 0–100% 音量 + 静音；关闭原声只听自己
  - 录音同步：预卷 1.5 秒，保存 `startMs` / `vocalSkipMs` / 原声版本；回放与逐句跟读页均跳过启动 lead-in
  - 每句新增原声片段试听、跟唱回放、录音/重录；原始片段到句尾自动停止
  - 原曲跟唱页每句新增“标准”读音播放，使用发音设置；没有原声/LRC 也可用；独立播放器不打断原声/跟唱进度
  - 修复首次“播放整段跟唱”误报“播放已取消”（初始媒体加载事件不再被当成取消）
  - 移除旧独立“整段录制”入口/路由/页面/导出 UI；已有 `scope=full` 录音保留但不展示，整段改由原曲跟唱页的跟唱 take 承担
  - 页面命名统一为“逐句跟读 / 原曲跟唱”，入口、返回、标题、文案与测试已同步
  - 修复模式切换时顶部栏刷新：标题、进度、录音数、tabs、菜单通过导航状态在 loading 阶段直接渲染；直接打开用骨架代替错误 fallback
  - 两个模式的 tabs 位置统一：顶部行 → tabs →（仅逐句跟读）进度行
  - 原曲跟唱底部 dock 改为桌面一行左右分栏：左侧原曲播放状态，右侧跟唱/录音控制；手机默认两行，原曲信息可展开
  - 原曲跟唱支持点击汉字播放标准粤拼读音；右侧时间按钮保留跳转到该句
  - 原曲跟唱整句“标准”按钮在手机有时间标记时移到歌词下方，其他情况下位于歌词前
  - 当前歌曲 workspace 数据缓存：Switching tabs reuses loaded StudyView/reference track；首次/显式 reload/变更后更新缓存，删除歌曲时清理
  - 新建歌曲只填标题；歌词可在逐句跟读页录入/编辑；原曲跟唱把 LRC 导入空歌词歌曲时自动生成歌词和时间轴；已有歌词不会被覆盖
  - Capacitor 8 Android shell (JDK/SDK/Gradle 国内镜像工具链已装在用户目录；debug 和 release APK 已构建)：`android/`、麦克风/音频权限、`allowBackup=false`、硬件返回键、mobile scripts、`docs/MOBILE.md`
  - 原曲播放器提升到共享路由 layout + 独立 referencePlayback 播放器；从原曲跟唱切到逐句跟读时继续播放，并显示底部 mini bar；逐句录音/标准音前停止原曲
  - 歌曲库每张卡只有一个“进入练习”；进入后顶部用“逐句跟读｜原曲跟唱”tabs 切换，两种模式共享歌曲标题并返回歌曲库
  - 歌曲库/歌词视觉：紧凑书架头、平铺 songbook 行、衬线标题、连续歌词纸面 sheet；tone colors 保留为数据层
  - 工作区顶栏瘦身：tabs + 歌名 + 更多菜单；原曲播放器/跟唱控制移到页面底部 dock
  - “更多”菜单统一提供发音设置和清除本歌录音；录音/保存/导入时 tabs 锁定
  - 声调图例移到页面底部；移动端 viewport/theme-color/touch/range 基线补齐
  - 逐句跟读页与原曲跟唱页顶部新增“清除本歌全部录音”（确认后原子删除逐句/整段/跟唱及分析，保留歌曲/歌词/原声/LRC）
  - 逐句跟读页整行标准读音和录音按钮均在歌词下方
  - 原声/LRC 更换后保留旧录音并提示可能失步；录音中离开需确认
  - IndexedDB v3：记录新增可选 `referenceSync` 与 `reference-full` scope，无新 store；v2→v3 迁移测试；ADR 0004
  - 新端口 `LayeredPlayback` + 双 HTMLAudio 适配器；单活动播放由 UI 协调
  - 所有音频继续只存本机；界面提示戴耳机，避免外放串音
- 验证：
  - `pnpm verify` 通过：version + typecheck + lint + **140 tests** + dependency-cruiser + build
  - `pnpm check:spec` 通过（活动 change `v0.8-distribution`；12 个主 specs，共 13 项）
- 下一步：
  - 本次采用本地签名。确认 GitHub 公开权限并启用 Pages（GitHub Actions）。后续如启用云签名，按 RELEASING.md 配置变量和 secrets。
  - 真机已安装 0.8.0 / versionCode 6，继续按 `docs/MOBILE.md` 清单验收
  - 验收 build 6 后打 `v0.8.0` tag，上传同一份 APK、web zip 和 SHA256SUMS 到两站，验证匿名下载与下载页二维码。
  - 归档 `v0.8-distribution`；之后回到真实使用打磨（`polish-*`）
- 阻塞/需要用户：
  - GitHub CLI 登录（用于核实公开状态、发布及启用 Pages）
  - Gitee Release 令牌或手动上传
  - 真机录音、跟唱与数据保留的实际使用反馈
  - Azure key + region（可选）
- 2026-12-14 验证：本地 `pnpm verify`（140 tests）与 `pnpm check:spec` 通过；GitHub Actions `Verify` 通过，2026-12-14
- 发布与本轮打磨的活动 OpenSpec change：`v0.8-distribution`、`polish-reference-dock`、`polish-reference-lines`
- 移动端：本机已装 JDK 21 + Android SDK 36 + Gradle 8.14.3；release keystore 已生成；签名 APK v0.8.0 已安装到真机（versionCode 6），签名与安装文件哈希已核对
- 已归档 OpenSpec change：`v1-foundation`、`v1-ui-recording`、`v1-release`、`polish-jyutping-spacing`、`polish-apple-design`、`polish-lyric-width`、`standard-pronunciation`、`whole-song-recording`、`full-recording-export`、`local-reference-track`、`reference-singing-takes`、`rename-practice-pages`、`peer-practice-pages`、`song-workspace-tabs`、`workspace-chrome`、`polish-lyrics-notebook`、`reference-char-pronunciation`、`workspace-data-cache`、`shared-reference-player`、`mobile-foundation`、`lyrics-from-lrc`
- 已知限制：原曲后台播放依赖独立播放器；跟唱 take 播放/录音仍随原曲跟唱页卸载；双 HTMLAudio 有毫秒级偏差；外放会把原声收进麦克风（建议耳机）；不做音准比对、不导出跟唱混音；旧独立整段录音/导出已退役但旧数据保留；Safari/iOS 的 Ogg Opus 待适配

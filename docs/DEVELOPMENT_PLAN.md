# CantoneSing 开发与持续维护计划（v1 + 长期）

## Context

用户想开发一款学习粤语歌的软件：导入歌词后逐字显示粤拼（Jyutping），并录下自己的发音回放，之后再迭代音准比对。当前项目目录为空，属于全新项目。用户更看重后期移植手机端的成本，因此选择 React + TypeScript 网页技术栈：桌面端先在浏览器运行，核心逻辑保持框架无关，后续用 Capacitor/Tauri 打包移动端时尽量只替换平台适配层。

用户明确要求：本计划要落到项目目录；先装好环境、依赖与约束；用表格逐项跟踪待办/完成；写好 `AGENTS.md` / `CLAUDE.md`；初始化 Git 并保证后续可回溯；建立项目记忆与会话联动（hook 或等效机制）；目标不是一次性初版，而是可持续更新、可维护的应用。

已与用户确认：
- 纯文本粘贴歌词，一行一句（v1 不支持 LRC 时间轴）。
- 每行逐字显示粤拼，声调用数字（如 `neoi5`）。
- 按句录音/回放/重录/删除在 v1 完整实现；整段录音留到下一阶段，但数据模型与存储结构预留。
- 音准比对不在 v1 实现，只预留分析接口。
- 浏览器本地运行，无后端、无账号、无网络请求；数据存浏览器 IndexedDB。
- UI/UX 需要专门打磨，并优先复用成熟开源方案，不重复造轮子。
- 明确分层与目录架构、模块解耦，防止多轮 AI 迭代（vibe coding）后失控；采用 OpenSpec 做轻量规格约束（Node CLI + skills，不是 MCP），依赖方向另由工具强制。

v1 不做：LRC/时间轴、原曲或伴奏播放、音准比对、整段录音、账号/云同步、多音字手动改音、数据导出。

默认决策（可随时调整）：项目许可证 MIT；每句只保留最新一条录音（重录即替换）；声调颜色默认开启；v1 不支持创建后编辑歌词；整段录音按“整首歌”设计（数据模型也支持片段）；移动端优先 Capacitor，Tauri 亦可，均只换适配器。

## 执行清单（状态以此表为准）

图例：`待办` / `进行中` / `完成` / `阻塞`。每完成一项，同步更新本表与 `docs/STATUS.md`；遇到阻塞写清原因和所需资源。

| # | 事项 | 产出 / 验收 | 状态 |
| --- | --- | --- | --- |
| 0 | 开发文档落地项目 | `docs/DEVELOPMENT_PLAN.md`（本计划）、`docs/STATUS.md`、`docs/adr/0001-layered-architecture.md` | 完成 |
| 1 | Git 基线 | `git init -b main`、`.gitignore`、`.githooks/pre-commit|pre-push`、`core.hooksPath`、初始提交 | 完成 |
| 2 | 约束文件 | `AGENTS.md`（唯一权威契约）、`CLAUDE.md`（导入 AGENTS + Claude 专属）、`.claude/agents/architecture-reviewer.md` | 完成 |
| 3 | UI/UX skill | 安装并验证 `frontend-design`，记录到 `docs/STATUS.md` | 完成 |
| 4 | OpenSpec | 全局 CLI、`openspec init --scope project --tools claude`、关闭遥测、skills 入库、`v1-foundation` change（其余按里程碑创建） | 完成 |
| 5 | 脚手架与依赖 | Vite + React + TS、TS 5.9.3、`to-jyutping`/`idb`/router、测试/边界工具、提交锁文件 | 完成 |
| 6 | 工程约束 | 路径别名、Vitest、ESLint、dependency-cruiser、`package.json` scripts、Git hooks | 完成 |
| 7 | 项目记忆与联动 | `docs/STATUS.md`、SessionStart hook、Claude 项目 memory、会话启动清单 | 完成 |
| 8 | M1 领域层 | model/ports/parseLyrics/annotate + 单测；`check:arch` 通过 | 完成 |
| 9 | M2 粤拼 | to-jyutping adapter + getStudyView + 真实词典集成测试；chunk ≤300 KB gzip | 完成（279.88 KB gzip） |
| 10 | M3 存储与用例 | IndexedDB 四 store、用例、fake、级联/替换测试 | 完成 |
| 11 | M4 歌曲库 UI | 创建/列表/删除、持久化、主题与键盘可用 | 完成 |
| 12 | M5 逐句跟读页 | Ruby 标注、声调图例、响应式、读屏 | 完成 |
| 13 | M6 录音/回放 | 权限/电平/60s/重录/删除/持久化；单录音与单播放协调 | 完成 |
| 14 | M7 收尾 | NOTICE、About、空/错状态、a11y、README、整段占位 | 完成 |
| 15 | v1 验收 | `pnpm verify` 全绿、手动清单通过、Git 工作区干净、打 tag `v0.1.0` | 完成 |

### v0.2 标准发音清单

| # | 事项 | 状态 |
| --- | --- | --- |
| S1 | jyutnet 离线音节库 + `pnpm setup:audio` + CC BY 4.0 署名 | 完成 |
| S2 | `PronunciationSource`/`SpeechSettingsStore` 端口与本地设置 | 完成 |
| S3 | 单字精确读音 + 整行离线拼接 + 内存缓存 | 完成 |
| S4 | 行级喇叭、点字发声、roving tabindex、播放协调 | 完成 |
| S5 | Azure 整行自然语音 + 设置弹窗 + 音色切换/回退 | 完成（代码/测试） |
| S5b | 发音设置 UI 测试（key/音色保存、自然语音优先） | 完成（55 tests） |
| S5c | 标准发音语速 1.0/1.15/1.3/1.45/1.6，默认 1.3×；单字/整行裁静音、15ms 间隔 | 完成 |
| S5d | 音色设置说明：仅 Azure 整行生效；无 key 时禁用选择；保存并试听；保存时停播 | 完成 |
| S6 | 真实浏览器离线验收：单字 `要→jiu3`、整行、录音互斥 | 完成 |
| S7 | Azure key 实测 HiuMaan/WanLung、清 key 回退 | 用户决定暂缓（适配器测试通过） |
| S8 | 归档 `standard-pronunciation`、更新状态/版本 | 完成（v0.2.0） |

### v0.3 整段录制清单

| # | 事项 | 状态 |
| --- | --- | --- |
| R1 | `saveFullRecording` 用例 + full scope 持久化 + 测试 | 完成 |
| R2 | `useRecorder` 目标泛化（line/full、每次最大时长） | 完成 |
| R3 | 独立整段录制页：入口卡片、sticky 控制条、全部歌词、开始/停止/回放/重录/删除 | 完成 |
| R4 | 与按句录音/标准音单录音器/单播放器互斥 | 完成 |
| R5 | 真实浏览器录制/刷新持久化/重录/删除验收 | 完成 |
| R6 | 归档 change + v0.3.0 | 完成 |
| R7 | 整段录音导出（原始格式、当前歌曲、只导出） | 完成 |

### v0.4 原曲跟唱 + LRC 清单

| # | 事项 | 状态 |
| --- | --- | --- |
| L1 | `ReferenceTrack`/`LineTiming` 模型与 LRC 纯函数解析/对齐/当前句 | 完成 |
| L2 | IndexedDB v2 分段迁移、`referenceTracks`、级联删除、迁移测试、ADR 0003 | 完成 |
| L3 | 导入/读取/删除参考音用例；逐句跟读页只读 `hasReferenceTrack` | 完成 |
| L4 | `AudioPlayback` 扩展 pause/resume/seek/time/progress；`useReferencePlayback` | 完成 |
| L5 | `LocalFilePicker` 端口 + 浏览器适配器（音频 100 MB / LRC 2 MB） | 完成 |
| L6 | 逐句跟读页“原曲跟唱”入口 + `/songs/:songId/reference` 页面 | 完成 |
| L7 | 导入/仅音频/仅 LRC 更新、sticky 播放条、拖动、当前句高亮、点击跳转、替换/移除、版权提示 | 完成 |
| L8 | 自动化测试、`pnpm verify`、`pnpm check:spec` | 完成（93 tests） |
| L9 | 真实浏览器 320/375/桌面验收；归档 change；发布 v0.4.0 | 完成（用户确认无大问题） |

### v0.5 跟唱录音 + 双轨回放清单

| # | 事项 | 状态 |
| --- | --- | --- |
| T1 | `referenceSync`、`reference-full` scope、保存整段跟唱用例、IDB v3 与迁移测试、ADR 0004 | 完成 |
| T2 | `LayeredPlayback` 端口、双 HTMLAudio 适配器、Fake 与 hook | 完成 |
| T3 | 录音启动/预卷/lead-in 跳过、逐句跟读页同步跳过 | 完成 |
| T4 | 跟唱控制条、整段录音/回放、逐句原声/跟唱/录音、逐句标准读音 | 完成 |
| T5 | 原声音量滑杆 + 静音、当前句跟随、替换失步提示、离开确认 | 完成 |
| T6 | 自动化测试、`pnpm verify`、`pnpm check:spec` | 完成（123 tests） |
| T7 | 真实浏览器耳机录音/串音/双轨回放/320 验收；归档 change；发布 v0.5.0 | 完成（v0.5.0） |
| T8 | 退役旧独立整段录制：入口/路由/页面/导出 UI 移除，旧 `scope=full` 数据保留 | 完成 |
| T9 | 逐句跟读页/原曲跟唱页顶部一键清除本歌录音（原子删除+确认）；标准行按钮移到歌词前同一行 | 完成 |
| T10 | 页面命名统一为“逐句跟读 / 原曲跟唱”，更新入口、返回、文案与测试 | 完成 |
| T11 | 逐句跟读/原曲跟唱改为歌曲库同级入口；移除逐句跟读页内入口；原曲跟唱返回歌曲库 | 完成 |
| T12 | 歌曲库单入口“进入练习” + 歌曲工作区顶部“逐句跟读/原曲跟唱”tabs | 完成 |
| T13 | 发布 v0.5.1（页面命名、单入口工作区、tabs） | 完成（v0.5.1） |
| T14 | 工作区 chrome：slim header、底部 dock、更多菜单、tab 录音锁定、移动端基线 | 完成 |
| T15 | 歌词本视觉：紧凑歌曲库、songbook 行、衬线标题、连续歌词 sheet、hover 能力查询 | 完成（统一验收） |
| T16 | 发布 v0.5.2：workspace chrome + 歌词本视觉 | 完成（v0.5.2） |
| T17 | 修复模式切换时歌名闪成“原曲跟唱” | 完成 |
| T18 | 修复双向模式切换时顶部栏/进度/菜单刷新，loading 阶段复用导航状态 | 完成 |
| T19 | 统一两个模式的 tabs 位置（标题行 → tabs → 进度行） | 完成 |
| T20 | 原曲跟唱底部 dock 左右分栏：播放状态 | 录音控制 | 完成 |
| T21 | 原曲跟唱点击汉字播放标准粤拼；时间按钮保留句跳转 | 完成 |
| T22 | 原曲跟唱整句“标准”按钮移到歌词前，与逐句跟读一致 | 完成 |
| T23 | 发布 v0.5.3：逐字标准音、稳定头部、dock 分栏 | 完成（v0.5.3） |
| T24 | 当前歌曲 workspace 数据缓存：切换 tab 不重读 IndexedDB/词典 | 完成 |
| T25 | 共享原曲播放器：路由 layout + 独立播放 lane + 逐句跟读后台 mini bar | 完成 |
| T26 | 发布 v0.6.0：共享工作区数据缓存 + 原曲跨模式播放 | 完成（v0.6.0） |
| T27 | Capacitor 8 Android shell、麦克风权限、返回键、mobile 脚本与设备清单 | 完成（debug APK 已构建；真机待设备） |
| T28 | 标题建歌 + 学习页手写歌词 + LRC 自动生成歌词 | 完成 |
| T29 | 重建移动端 APK（歌词变更后） | 完成（已推送手机） |
| T30 | 发布 v0.7.0：标题建歌、手写歌词、LRC 自动歌词、Android shell | 完成（v0.7.0） |

### v0.8 发布与分发清单

| # | 事项 | 状态 |
| --- | --- | --- |
| D1 | 正式签名：仓库外 keystore、`keystore.properties`（忽略）、Gradle release signing、版本 0.8.0/versionCode 9 | 完成（签名 APK 已构建并验证） |
| D2 | 版本一致性：`pnpm check:version` 纳入 `pnpm verify`，Android versionName 与 package.json 对齐 | 完成 |
| D3 | 品牌资产：唱片图标、自适应图标、启动图；`scripts/generate-android-icons.py` 可重建 | 完成 |
| D4 | CI：PR verify、tag 构建签名 APK + web zip + SHA256SUMS、GitHub Release；Pages 下载页工作流 | 完成（待首次实际运行） |
| D5 | 文档：PRIVACY、CONTRIBUTING、SECURITY、issue 模板、RELEASING、DISTRIBUTION、README 下载区 | 完成 |
| D6 | 两行页脚：作者、邮箱、版本与可展开的「关于与隐私」及 UI 测试 | 完成 |
| D7 | 仓库已建（GitHub `Zeedff/Cantonesing`、Gitee `zeedff/cantone-sing`），占位符已替换，`master` + tags 已推送，GitHub CI Verify 通过 | 完成 |
| D7b | 本地签名，CI 签名改为可选，启用 Pages（Source: GitHub Actions） | 已从 master 部署，下载页与二维码匿名访问成功 |
| D8 | 真机安装签名 APK（v0.8.0 / versionCode 9，约 23 MB），按 MOBILE.md 清单验收，记录结果 | build 3 → 4 → 5 → 6 → 7 → 8 → 9 覆盖更新、启动和 SHA-256 核对通过，待使用验收 |
| P-about | 歌曲库页脚采用方案 C，默认两行，详细信息可收起 | build 9 真机默认两行，三种宽度开合验证通过，待用户确认 |
| P-library | 歌曲库歌名优先、进度与练习同排、删除移至右上角，页脚分组 | build 8 已覆盖安装，320、375、1280px 检查通过，待视觉确认 |
| P-contact | 歌曲库页脚增加英文作者和邮箱，地址可复制或点按 | build 7 已安装，147 项测试通过，真机页脚单行显示署名和邮箱，待视觉验收 |
| P-lines | 手机原曲跟唱高亮行让出歌词宽度，时间与整句操作同排 | build 6 已安装，未录句真机检查通过，145 项测试通过，用户已确认，待多宽度检查 |
| P-dock | 手机原曲跟唱底部两行控制、原曲信息折叠 | 用户已确认 build 6 整体布局，待浏览器多宽度检查 |
| P-spacing | 收紧逐句跟读换行及按钮间距 | 已验证，待视觉确认 |
| P-type | 调小手机逐句跟读字号，减少换行 | 示例浏览器检查通过，待视觉确认 |
| P-reading | 逐句跟读排版、录音操作与窄屏顶栏 | 已实现，待用户视觉确认 |
| P-mobile | 开发时实时预览手机布局，调整系统栏与小屏排版 | 浏览器及自动检查通过，待用户确认 |
| D8b | 本地构建、证书核验、离线资源和分发包校验、中文发布说明与二维码 | 已验证 GitHub 三个附件及二维码 |
| D9 | 发布 v0.8.0 至 GitHub、Gitee 和下载页，归档 `v0.8-distribution` | 两站标签已核对。GitHub 已发布并验证匿名下载，Gitee 首页使用相同直链，独立附件待上传 |
| I1 | iOS 原生工程、同步、麦克风说明、品牌资源及版本校验 | 已完成本地同步及 Android 调试包回归 |
| I2 | GitHub macOS 真机 IPA 与 SHA-256 | 已完成 [build 2](https://github.com/Zeedff/Cantonesing/actions/runs/51640834142)，真机 arm64、资源、ZIP 及 IPA 校验通过 |
| I3 | 本地签名及 iPhone 真机验收 | 完成。iPhone 已通过安装与启动、导入播放、离线标准音、录音跟唱和耳机回放验收。重启及覆盖升级后歌曲、原曲和录音均保留 |
| I4 | 将已验收的 iOS 工程合入共享主分支 | 已快进合并至 `master`，保留 Android 发布流程和 iOS 手动构建入口，版本仍为 0.8.0 |
| D10 | Android 0.8.1 build 10、网页 ZIP 与 iOS 0.8.0 build 6 未签名预发布 | 已发布，GitHub Verify 与 Pages 通过，Gitee 已镜像源码与标签。三个包、两份校验文件、下载页与二维码均通过匿名下载核验。Android build 10 尚未实机验证。 |
| P-ios-audio | iOS 耳机人声居中与跟唱原声音量（polish-ios-headphone-playback） | 完成。用户确认 iPhone 双耳人声与原声 100% → 0% → 100% 静音、恢复均通过 |
| P-ios-files | iOS 本机音频和 LRC 灰显（polish-ios-file-picker） | 完成。WebKit 三宽度检查通过，用户确认 build 3 真机可选择 MP3 和 LRC、保存、播放并逐句高亮 |

### 体验打磨清单（持续，每个阶段之间）

| 轮次 | 用户实测反馈 | 处理 | 状态 |
| --- | --- | --- | --- |
| P1 | 粤拼注音太挤、字距偏紧 | 间距与字号已确认（0.53em / 0.13em 边距） | 完成 |
| P2 | 安装 Apple Design skill 并优化页面 | HIG 八原则复核；紧凑英雄区、权限说明、按下态、12px 控制间距/字号下限、安全区 | 完成 |
| P3 | 逐句跟读页歌词行偏窄、提前换行 | 逐句跟读页 880→1120px；控件移到歌词下方 | 完成 |

详见 [`docs/POLISH.md`](POLISH.md)。

## 需要你提供的资源/授权

1. **Git 身份**：本机没有全局 `user.name/user.email`。请提供两者，或授权我用仓库本地临时身份 `CantoneSing Dev <dev@cantonesing.local>`（历史会保留该身份，之后可改但旧提交不变）。
2. **全局安装 OpenSpec**：`npm install -g @fission-ai/openspec@latest`（nvm 用户目录，不需要 sudo）；若你的环境需要额外权限，请批准或代跑。安装后需**重启 Claude Code/新开会话**，`/openspec-*` skills 才会出现。
3. **安装 frontend-design skill**：`/plugin install frontend-design@claude-plugins-official` 或 `claude plugin install ...`；若出现信任/权限确认，请批准；必要时 `/reload-plugins`。
4. **麦克风实测**：虚拟机声卡是否透传只有实际录音能确认；需要你说话并确认回放。
5. **网络/镜像**：若 npm registry 或 plugin marketplace 不通，请提供代理/镜像；否则我会报具体错误。
6. **模型（可选）**：OpenSpec 与架构规划建议用高推理模型；当前 `deepseek-flash` 可能削弱规格质量，可用更强模型完成规格与关键评审。

以上之外不需要额外资源；依赖、配置、文档、hooks、初始提交都可以由我完成。

## 技术选型与开源复用

| 能力 | 方案 | 说明 |
| --- | --- | --- |
| 粤拼标注 | **`to-jyutping@3.1.1`**（CanCLID） | 直接复用，不自建词典。词级最长匹配 trie，逐字输出读音，标点返回 `null`；自带多音字候选、`customize()` 覆盖、IPA 转换、ESM/CJS/浏览器构建和 TS 类型。代码 BSD-2-Clause，词典源自 rime-cantonese（CC BY 4.0），需在关于页与 `NOTICE.md` 署名。构建后单独 chunk 约 389 KB（gzip 约 280 KB），按需动态加载。 |
| 本地存储 | **`idb@8.x`**（ISC） | 极轻的 Promise 化 IndexedDB 封装；录音以 `ArrayBuffer` + MIME 存库，播放边界再重建 Blob，保持 domain 无 DOM 类型、便于未来音高分析。 |
| 录音 | 浏览器原生 `getUserMedia` + `MediaRecorder` | 不引入 RecordRTC 等库。运行时按支持选 `audio/webm;codecs=opus` → `audio/ogg;codecs=opus` → `audio/mp4` → `audio/webm`，始终记录实际 MIME；只在 `stop()` 后组装最终 Blob，不用 timeslice。 |
| 播放 | 原生 `HTMLAudioElement` + object URL | 全局单播放器，避免多段同时播放；卸载/替换时 revoke URL。 |
| 路由 | `react-router-dom@7` 的 **HashRouter** | 静态托管与未来 Capacitor 包装都不需要服务器 fallback。 |
| 样式 | CSS Modules + 全局设计 token | 不引 UI 组件库，便于形成独特视觉并控制包体；弹窗用原生 `<dialog>`。 |
| 图标 | 内联 SVG 组件 | 只保留麦克风、播放、暂停、删除、返回、加号等少量图标。 |
| 测试 | Vitest + Testing Library + fake-indexeddb | 覆盖核心解析、标注、存储与录音交互。 |

其他调研结论：
- `@rubyfield/react` 是基于 Tiptap 的富文本 ruby 编辑器，对本项目过重，不使用；Ruby 标注用标准 `<ruby>/<rt>` 自行渲染。
- 社区已有粤语歌词工具（如 Canto-0243）可参考交互，但没有可直接复用的“粘贴歌词 → 逐字粤拼 + 按句录音”完整应用，本项目仍需自建 UI。
- 本机已装 Noto Sans CJK HK/SC，中文显示无豆腐块风险；无需在线字体。
- **TypeScript 固定 5.9.x**：当前最新 TS 7 超出 `typescript-eslint@8.75` 的支持范围（`<6.1`），脚手架若给 7 需降到 5.9.3。
- 新增根目录 `NOTICE.md`：声明 to-jyutping BSD-2-Clause、Rime-Cantonese CC BY 4.0、数据未修改，并附许可证链接。

## 分层架构与目录

采用六边形（端口/适配器）分层。核心目的：无论后续 vibe coding 多少轮，依赖方向都不被破坏；换存储、换录音实现、拆包、移植移动端时只动适配器与组合根。

依赖规则（只允许向内依赖）：

| 层 | 职责 | 允许依赖 | 禁止 |
| --- | --- | --- | --- |
| `domain` | 实体、值对象、纯函数、端口接口 | 仅标准 TS | React/DOM、`idb`、`to-jyutping`、其他层 |
| `application` | 用例编排、DTO | `domain` | React/DOM、具体适配器、第三方运行时库 |
| `adapters` | 实现 domain 端口（IndexedDB、词典、录音、播放） | `domain` + 对应第三方库 | `application`、`ui`、`app` |
| `ui` | React 页面/组件/展示 hooks | `domain` 的公开类型与端口、`application` 用例 | `adapters`、`app`、直接使用浏览器存储/录音 API |
| `app` | 组合根，唯一组装实现的地方 | 全部 | — |

跨层只经各层 `index.ts` 公开 API；层内用相对路径；禁止反向依赖与循环依赖。

```
src/
├── domain/                       # 纯逻辑，可在 Node/jsdom 之外单测
│   ├── model/{song,audio,jyutping,errors}.ts
│   ├── lyrics/parseLyrics.ts
│   ├── jyutping/annotate.ts      # readings → 逐字标注、声调提取
│   ├── ports/
│   │   ├── SongRepository.ts
│   │   ├── PronunciationDictionary.ts
│   │   ├── AudioRecorder.ts
│   │   ├── AudioPlayback.ts
│   │   ├── PitchAnalyzer.ts      # v1 只有接口
│   │   ├── IdGenerator.ts
│   │   └── Clock.ts
│   └── index.ts
├── application/
│   ├── songs/{createSong,deleteSong,listSongSummaries,getStudyView}.ts
│   ├── recordings/{saveLineRecording,deleteRecording}.ts
│   ├── dto.ts                    # SongSummary / StudyView / AnnotatedLine
│   ├── services.ts               # AppServices 接口，供 UI 引用
│   └── index.ts
├── adapters/
│   ├── jyutping/ToJyutpingDictionary.ts  # 动态 import + 缓存
│   ├── storage/IdbSongRepository.ts
│   ├── audio/WebMediaRecorder.ts
│   ├── audio/HtmlAudioPlayback.ts
│   └── system/{CryptoIdGenerator,SystemClock}.ts
├── ui/
│   ├── pages/{LibraryPage,SongPage}.tsx
│   ├── components/{song,lyrics,audio,ui}/...
│   ├── hooks/{useRecorder,usePlayback}.ts
│   ├── providers/ServicesProvider.tsx    # 只定义 context，不 import adapters
│   └── styles/{tokens,global}.css
├── app/
│   ├── createServices.ts         # 组合根：new adapters + 组装用例
│   ├── App.tsx                   # Router + ServicesProvider
│   └── main.tsx
└── test/
    ├── setup.ts
    └── fakes/{InMemorySongRepository,FakeRecorder,FakePlayer,FakeDictionary}.ts
```

根目录另有 `AGENTS.md`、`CLAUDE.md`、`docs/`（`DEVELOPMENT_PLAN.md`、`STATUS.md`、`adr/`）、`.claude/`（`settings.json`、`agents/`、`skills/`）、`.githooks/`、`scripts/session-context.sh`、`.dependency-cruiser.cjs`、`openspec/`（规格与 change）、`NOTICE.md`；组件样式与组件同目录（`*.module.css`），避免全局样式膨胀。

关键端口契约（先定接口，后写实现）：

```ts
interface PronunciationDictionary {
  getReadings(text: string): Promise<ReadonlyArray<{ char: string; reading: string | null }>>;
}
interface SongRepository {
  listSongs(): Promise<Song[]>;
  getSong(id: string): Promise<Song | null>;
  saveSong(song: Song): Promise<void>;
  deleteSong(id: string): Promise<void>;
  listRecordings(songId: string): Promise<Recording[]>;
  replaceRecording(next: Recording, previousId?: string): Promise<void>;
  deleteRecording(id: string): Promise<void>;
  putAnalysis(analysis: AnalysisRecord): Promise<void>;      // v1 备用
  listAnalyses(recordingId: string): Promise<AnalysisRecord[]>;
}
interface AudioRecorder {
  start(options?: { maxDurationMs?: number; onLevel?: (level: number) => void }): Promise<void>;
  stop(): Promise<RecordedClip>;
  cancel(): void;
}
interface AudioPlayback {
  play(clip: RecordedClip): Promise<void>;
  stop(): void;
  subscribe(listener: (state: PlaybackState) => void): () => void;
}
interface PitchAnalyzer { analyze(clip: RecordedClip): Promise<PitchContour>; } // v1 仅接口
```

关键装配方式：

- 用例采用「依赖注入工厂」：如 `createCreateSong({ repo, ids, clock })` 返回 `async (input) => Song`；不直接 import 适配器，便于用 fake 做应用层测试。
- `PronunciationDictionary` 为异步端口（内部懒加载 to-jyutping）；`getStudyView` 一次取歌 + 录音 + 逐行标注，UI 不接触词典库。
- `UI` 只拿到 `AppServices`（用例 + `AudioRecorder`/`AudioPlayback` 端口）；`app/createServices.ts` 是唯一 `new WebMediaRecorder()` / `new IdbSongRepository()` 的地方。
- 新增浏览器能力（如音准分析）时，流程固定为：先在 `domain/ports` 加接口 → `adapters` 实现 → `app` 注入 → 写 fake + 测试；禁止在组件里直接调用浏览器 API。
- 新第三方库只允许出现在对应 adapter 内；UI 与用例不得直接依赖。

## 架构约束（可执行，防漂移）

1. **路径别名**：`@domain/*`、`@application/*`、`@ui/*`、`@app/*`；只在 `app` 内允许 `@adapters/*`。
2. **依赖守卫**：引入 `dependency-cruiser`，配置 `.dependency-cruiser.cjs` 强制上表规则 + `no-circular`，忽略 `*.test.*` 与 `src/test`；脚本 `pnpm check:arch`。
3. **统一校验**：`pnpm verify` = `typecheck` + `lint` + `test` + `check:arch` + `build`；每个里程碑结束前必须全绿。
4. **架构决策记录**：`docs/adr/0001-layered-architecture.md` 记录分层理由与规则；改变分层需新增 ADR。
5. **项目约束文件**：`CLAUDE.md` 写明“新能力 = port + adapter + fake + tests”“UI 不得 import adapters”“跨层走 index”，让后续 AI 会话有稳定上下文。
6. **测试分层**：domain 纯单测；application 用内存 fake；adapters 用 fake-indexeddb / mock 浏览器 API；ui 只 mock `AppServices`。这样每层可独立验证，重构不会牵一发动全身。
7. **先单包、后拆包**：v1 用单包严格分层，domain/application 无浏览器依赖；将来可机械地抽成 pnpm workspace 包（`packages/core`、`packages/web`），无需重写。

## 规格约束（OpenSpec）

核实结论（2026-12-12）：OpenSpec 是 **Node CLI + Agent Skills**（`@fission-ai/openspec@2.4.0`，MIT），**不是 MCP server，也不是 Claude Code plugin**。`openspec init` 在项目内安装 `SKILL.md` skills，Claude Code 以 `/openspec-*` 调用；skill 通过 `Bash(openspec:*)` 调 CLI，因此 `openspec` 必须在 PATH 上。Node 要求 ≥22.20（本机 22.23.2 满足）。**只安装带 scope 的包**：无 scope 的 `openspec@0.0.0` 是无关废弃包。

安装与初始化（计划批准后执行）：
1. `npm install -g @fission-ai/openspec@latest`。
2. 项目根执行 **`openspec init --scope project --tools claude`**（项目级；默认 global 会写 home，不要用）。
3. `openspec config set telemetry.enabled false`；如需禁更新检查可设 `OPENSPEC_NO_UPDATE_CHECK=1`。
4. 生成并提交：`openspec/config.yaml`、`openspec/specs/`、`openspec/changes/`、`.agents/skills/openspec-*`、`.claude/skills/` 链结；**重启 Claude Code** 后 `/openspec` 可用。
5. 新项目 `init` 不会修改 `CLAUDE.md`/`AGENTS.md`（只有旧版遗留块会被清理）；我们的约束文件独立维护。

轻量用法（保持默认 core profile，不启用扩展工作流）：
- `openspec/config.yaml`：写产品范围、分层架构摘要、非目标与规则，引用 `AGENTS.md`/`CLAUDE.md` 与 ADR。
- 能力规格：`song-library`、`lyrics-import`、`jyutping-annotation`、`line-recording`、`local-persistence`；Requirement + WHEN/THEN Scenario。
- 变更记录：`v1-foundation`（M1–M3，已归档）、`v1-ui-recording`（M4–M6，UI 与录音合并记录，待归档）、`v1-release`（M7/验收）。每个 change 的 `tasks.md` 直接映射执行清单。
- 流程：`/openspec-explore`（可选）→ `/openspec-propose <change>` → 人工审核 proposal/specs/tasks → `/openspec-apply-change` → `/openspec-update-change`（需求变了才用）→ `pnpm verify` → `/openspec-archive-change`；`openspec validate --strict` 做结构校验。
- 不把规格校验塞进 `pnpm verify`；代码门槛由 typecheck + lint + test + check:arch + build 决定，另设 `pnpm check:spec`。

边界：OpenSpec 的 `validate` 只校验规格结构，**不约束代码依赖方向或代码-规格一致性**；后者由 dependency-cruiser + `AGENTS.md`/`CLAUDE.md` + ADR 强制执行。规格与代码冲突时，先更新规格再改码，避免双重真相。

## 项目记忆与自动化

目标：新会话不需要靠聊天历史，也能知道“项目是什么、现在做到哪、下一步做什么、有哪些硬约束”。

### 记忆分层

| 文件 | 角色 | 更新时机 |
| --- | --- | --- |
| `AGENTS.md` | **唯一权威契约**：目标、分层/目录、命令、流程、禁止事项；tool-agnostic | 架构/流程变化时 |
| `CLAUDE.md` | Claude Code 自动加载；用 `@AGENTS.md` 导入权威契约，只写 Claude 专属（plan mode、子代理、hooks） | 仅 Claude 专属内容变化 |
| `docs/DEVELOPMENT_PLAN.md` | 本计划 + 执行清单表（待办/进行中/完成/阻塞） | 每完成一项 |
| `docs/STATUS.md` | 当前里程碑、已完成、下一步、阻塞、最近提交、验证结果 | 每次会话结束/里程碑 |
| `docs/adr/*.md` | 不可逆或跨层决策（分层、存储、录音、移动端） | 做决策时 |
| `openspec/specs` + `changes` | 行为规格与变更记录；archive 后成为当前规格 | 每个 change |
| Claude 项目 memory | `~/.claude/projects/.../memory/` 一条 project 记忆，指向上述文件与当前里程碑 | 里程碑/重大决策 |

评估结论：**两个都写**。`AGENTS.md` 是跨工具（Claude Code、Codex、Cursor、OpenSpec 等）的唯一权威；`CLAUDE.md` 只做 `@AGENTS.md` 导入 + Claude 专属补充，避免双份规则漂移。若 `@AGENTS.md` 导入在当前版本不生效，则 `CLAUDE.md` 保留“先读 AGENTS.md”的强制指令并复制最小硬规则，同时在 `docs/STATUS.md` 记录验证结果。

`AGENTS.md` 必备段落：目标/非目标、技术栈与命令、分层依赖表、目录职责、端口/适配器规则、测试与验收、OpenSpec 流程、Git/提交约定、会话开始/结束协议、已知风险与资源需求。

`docs/STATUS.md` 模板：
```md
# CantoneSing Status
- 当前里程碑：
- 已完成（含 commit）：
- 下一步：
- 阻塞/需要用户：
- 最近验证：`pnpm verify` / 手动清单
- 活动 OpenSpec change：
- 已知风险：
```

### 自动联动

1. **Claude SessionStart hook**：`.claude/settings.json` 配置 `SessionStart` 执行 `bash scripts/session-context.sh`，输出 `docs/STATUS.md` 摘要 + 当前分支/最近 5 条提交/未提交变更 + 活动 OpenSpec change。用 `update-config` skill 写入并验证 hook 输出确实进入新会话上下文。
2. **Git hooks**（原生，不引 husky）：
   - `.githooks/pre-commit`：`pnpm lint && pnpm check:arch`；
   - `.githooks/pre-push`：`pnpm test && pnpm build`；
   - `git config core.hooksPath .githooks`；除非紧急，不使用 `--no-verify`。
3. **会话协议**：
   - 开始：读 `AGENTS.md`/`CLAUDE.md`/`docs/STATUS.md`，确认当前 OpenSpec change；不凭记忆改架构。
   - 结束：更新 `docs/STATUS.md` → `pnpm verify` → OpenSpec archive（如完成）→ Git commit（Conventional Commits）→ 更新执行清单状态。
4. **不做**自动提交的 `PostToolUse` hook，避免噪音和不可控历史；提交点由里程碑流程控制。

### Git 可回溯约定

- `git init -b main`；提交 `.gitignore`、锁文件、`.agents/skills`、`.claude/skills`、`openspec/`、文档与源码。
- **小步提交**：domain/application/adapter/ui 每完成一个可验证单元就提交，不堆积大提交；消息格式 `feat|fix|chore|docs|test|refactor: 摘要`，结尾按当前要求附 `Co-Authored-By: Claude Code <noreply@anthropic.com>`。
- 每个里程碑至少一个带验证结果的提交；不用 `--amend` 改写已推送历史，不强制推送共享分支。
- v1 完成打 tag `v0.1.0`；破坏性架构调整前开分支或 ADR。
- 不提交 `.env`、密钥、`node_modules`、`dist`、本地编辑器配置、`.claude/settings.local.json`。

## 数据模型

```ts
interface Song {
  id: string;
  title: string;
  lyricsText: string;      // 原始粘贴文本，便于以后重新解析
  lines: LyricLine[];
  createdAt: number;
  updatedAt: number;
}

interface LyricLine {
  id: string;
  index: number;
  text: string;
  overrides?: ReadingOverride[];   // 预留：逐字读音覆盖，v1 无编辑 UI
}

interface ReadingOverride { charIndex: number; jyutping: string; }

// 用联合类型为“整段录音”预留，不需迁移
type RecordingScope =
  | { kind: 'line'; lineId: string }
  | { kind: 'full'; lineRange?: { startLineId: string; endLineId: string } };

interface RecordedClip {
  bytes: ArrayBuffer;     // 编码后的音频，而非 Blob，保持 domain 无 DOM 类型
  mimeType: string;       // 实际录制格式，不写死
  durationMs: number;     // 用录音计时器，WebM metadata 可能为 Infinity
  sampleRate: number | null;
  channelCount: number | null;
  autoStopped?: boolean;
}

interface Recording extends RecordedClip {
  id: string;
  songId: string;
  kind: 'user' | 'reference';   // v1 只用 user，为原曲参考音预留
  scope: RecordingScope;
  sizeBytes: number;
  createdAt: number;
  updatedAt: number;
  schemaVersion: 1;
}

// v1 只建 store 与类型，不实现分析；避免以后升级数据库
interface AnalysisRecord {
  id: string;
  recordingId: string;
  kind: 'pitch' | 'pitch-comparison';
  algorithm: string;
  createdAt: number;
  schemaVersion: 1;
}
```

`PlaybackState`（idle/playing/paused）与 `PitchContour`（未来音高帧）在 `domain/model` 中占位定义，v1 不实现后者。

IndexedDB v1 建四个 store：`songs`（keyPath `id`，索引 `by-updated`）、`recordings`（keyPath `id`；索引 `by-song`、`by-line`、`by-song-scope`、`by-line-kind`、`by-created`）、`analyses`（v1 空 store，为音准预留）、`meta`（schema 版本）。录音以 `ArrayBuffer` + MIME 存储。删除歌曲在单事务中级联删除其录音与对应分析；替换录音同一事务写入新录音、删除旧录音及其分析，避免孤儿数据。

写入时把 `scope.kind` / `scope.lineId` 冗余为顶层 `scopeKind` / `lineId` 供 IndexedDB 索引；domain 类型仍保持联合类型，映射只在存储适配器内完成。

`SongRepository` 端口契约见上方；`createSong` 属于应用用例（解析歌词、生成 ID、写库），不在 repository 里做业务。列表页的“已录句数/总句数”由 `listSongSummaries` 用例组合歌曲与录音计算，不做容易漂移的计数冗余。

## UI/UX 设计

### 设计 skill

- **采用 Anthropic 官方 `frontend-design`**：Apache-2.0，纯提示词，无脚本/hooks/MCP；本机 `claude-plugins-official` marketplace 已注册，可直接安装。
- 安装（计划批准后执行）：在项目会话中 `/plugin install frontend-design@claude-plugins-official`；若提示则 `/reload-plugins` 或重开会话，`claude plugin list` 验证。
- 在 M4/M5/M7 做界面前调用 `/frontend-design:frontend-design`，以“唱片内页 / 歌词手帐”为 brief 生成布局、字体与配色，再落成 CSS tokens；不采用其可能给出的通用 SaaS 风格。
- 备选 `ui-ux-pro-max`（MIT，但含 Python 搜索脚本、体量较大、预设驱动），暂不安装；需要更系统的设计数据库时再评估。**以上都不需要 MCP server。**

视觉方向：**唱片内页 / 歌词手帐**。暖纸色背景、墨色正文、朱砂色强调，克制且有学习工具的秩序感；避免通用后台模板感。支持浅色/深色（`prefers-color-scheme`），全部使用 CSS 变量。色板按语义角色组织（`surface` / `on-surface` / `primary` / `outline` / `error`），便于系统化对比度与主题切换。

- 字体：汉字用本机已有的 `"Noto Sans CJK HK", "Noto Sans CJK SC"`，粤拼用 `ui-sans-serif/system-ui` 与小号字；不依赖在线字体。
- 色彩：浅色底 `#F7F3EA`、卡片 `#FFFDF8`、正文 `#1F1B16`、强调 `#B5442E`；深色底 `#171512`、卡片 `#211E1A`、正文 `#F2ECE2`。所有文字达到 WCAG AA。
- 声调配色只作用于粤拼的**声调数字**（罗马字母保持墨色），并始终保留数字本身，不依赖颜色传达信息；声调数字文字对比度 ≥ 4.5:1。六调示例：1 朱红、2 琥珀、3 绿、4 蓝、5 紫、6 灰蓝；配一个可展开的「六声调图例」，以 LSHK 1–6 调号为准。
- 歌词 Ruby：每个汉字一个 `<ruby>字<rt>jyut6</rt><rp>(jyut6)</rp></ruby>`（`<rp>` 作为不支持 ruby 时的回退），`ruby-position: over`；标点/拉丁字母不生成 ruby；`rt` 字号约 0.5–0.6em、行高留足 2.2–2.4，窄屏自动降字号。整句文本容器提供 `aria-label="原句（粤拼读音）"`，视觉层 `aria-hidden`，避免读屏重复朗读。
- 页面：
  1. **歌曲库**：品牌标题、简短说明、「新建歌曲」主按钮；歌曲卡片显示标题、句数、已录进度条、更新时间与删除操作；空状态给出一条可直接体验的示例歌词。
  2. **新建歌曲弹窗**（原生 `<dialog>`）：标题输入 + 歌词 textarea，实时显示「共 N 句」，校验空标题/空歌词；创建后直接进入逐句跟读页。
  3. **逐句跟读页**：吸顶头部含返回、歌名、「已录 3 / 12 句」进度；下面是逐句卡片。每张卡片包含句序、Ruby 歌词、录音/播放控件。录音中卡片显示红色描边、计时和实时电平条；已录音显示播放按钮、时长、重录与删除；正在播放显示暂停与进度。
  4. **整段录制区**：在 v1 以禁用卡片呈现「整段录制 · 即将支持」，说明按句练习已可用，为下一阶段占位。
  5. **关于/数据来源**：署名 CanCLID ToJyutping（BSD-2-Clause）与 Rime-Cantonese（CC BY 4.0），声明录音只存本地。
- 交互规则：全局同一时间只允许一个录音、一个播放；开始录音时停止播放，录音中禁用其他录音按钮；录音最长 60 秒自动停止；离开页面自动取消未完成录音并释放麦克风；替换录音与删除歌曲均需确认；所有按钮 44×44px 以上、有清晰 `:focus-visible`（2px 以上、与背景 3:1）；吸顶头部不得遮挡焦点控件（`scroll-margin-block-start`）；尊重 `prefers-reduced-motion`；不做自动播放。
- 错误与空状态：麦克风权限被拒时显示中文引导（Firefox：地址栏权限 → 麦克风）与重试；词典加载失败显示重试；IndexedDB 不可用时提示改用普通窗口/关闭隐私模式。
- 响应式：桌面单列歌词卡（最大约 880px），控件在右；≤640px 时控件换行到底部、字号与间距适配触屏；在 320px 与 375px 两档宽度下验证不溢出、Ruby 不碰撞，为后续 Capacitor 手机端打基础。

设计参考：[W3C Ruby Annotation](https://www.w3.org/TR/ruby/)、[MDN `<ruby>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ruby)、[WCAG 1.4.1 不能只靠颜色](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)、[WCAG 2.4.11/2.4.13 焦点](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)、[Material 3 色彩角色](https://m3.material.io/styles/color/roles)、[Apple HIG 音频播放](https://developer.apple.com/design/human-interface-guidelines/playing-audio)、[LSHK Jyutping FAQ](https://www.lshk.org/jyutping)。

## 实施步骤

**M0 环境、约束、Git 与项目记忆**
- 先脚手架与依赖（避免 Vite 在非空目录提示覆盖）：`pnpm create vite . --template react-ts`；`pnpm add to-jyutping@3.1.1 idb react-router-dom`；`pnpm add -D typescript@5.9.3 vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event fake-indexeddb dependency-cruiser`；保留脚手架 ESLint。**不要用 TS 7**（`typescript-eslint@8.75` 不支持）；提交 `pnpm-lock.yaml`。
- Git 基线：`git init -b main`；扩展 `.gitignore`；配置 `.githooks/pre-commit` 与 `pre-push`；`git config core.hooksPath .githooks`。首次提交在全部 M0 完成后进行（需先确定 Git 身份）。
- 建立项目文档：`docs/DEVELOPMENT_PLAN.md`（本计划全文 + 执行清单表）、`docs/STATUS.md`、`docs/adr/0001-layered-architecture.md`、`README.md` 骨架、`NOTICE.md`。
- 约束文件：`AGENTS.md` 作为唯一权威（层规则、目录、命令、流程、禁止事项）；`CLAUDE.md` 用 `@AGENTS.md` 导入 + Claude 专属说明；`.claude/agents/architecture-reviewer.md`（只读 Read/Grep/Glob/Bash）。
- 安装 `frontend-design`：`/plugin install frontend-design@claude-plugins-official`，必要时 `/reload-plugins` 或重开会话；`claude plugin list` 验证。M4/M5/M7 做 UI 前调用 `/frontend-design:frontend-design`。
- OpenSpec：`npm install -g @fission-ai/openspec@latest` → `openspec init --scope project --tools claude` → `openspec config set telemetry.enabled false` → 在 `openspec/config.yaml` 写范围/架构摘要。提交 `.agents/skills`、`.claude/skills`、`openspec/`；**重启 Claude Code 后**验证 `/openspec`，再 `/openspec-propose v1-foundation`；其余 4 个 change 在对应里程碑开始时创建。
- 工程配置：`vite.config.ts` 的 Vitest（jsdom、setup）、`tsconfig` 路径别名、`.dependency-cruiser.cjs`、`eslint`、`src/test/setup.ts`、`src/App.test.tsx` smoke test（避免空测试导致 `pnpm verify` 失败）；`package.json` 脚本：`dev`、`build`、`test`、`test:watch`、`typecheck`、`lint`、`check:arch`、`check:spec`、`verify`。
- 项目记忆联动：`scripts/session-context.sh` + `.claude/settings.json` 的 `SessionStart` hook（用 `update-config` skill 配置并验证）；写一条 Claude 项目 memory 指向 `docs/STATUS.md` 与当前里程碑。
- 验证并首次提交：`pnpm exec tsc --version` 为 5.9.x；`pnpm verify` 通过；`pnpm dev` 在 Firefox 打开 `http://localhost:5173`；`pnpm build` 成功；`git status` 干净；执行清单第 0–7 项标记完成。

**M1 领域层：模型、端口与歌词解析**
- 新增 `src/domain/model/*`、`src/domain/ports/*`、`src/domain/lyrics/parseLyrics.ts`、`src/domain/jyutping/annotate.ts`、`src/domain/index.ts`。
- 端口先于实现定义：`SongRepository`、`PronunciationDictionary`、`AudioRecorder`、`AudioPlayback`、`PitchAnalyzer`、`IdGenerator`、`Clock`。
- 处理 CRLF、首尾空白、空行过滤、行序与稳定 ID。
- 验证：单测覆盖普通文本、空行、CRLF、混合中英文、超长行；`pnpm check:arch` 确认 domain 无外部运行时依赖。

**M2 粤拼适配器与应用用例**
- 新增 `src/adapters/jyutping/ToJyutpingDictionary.ts`（动态 `import('to-jyutping')`、缓存 Promise、实现端口）。
- 新增 `src/application/songs/getStudyView.ts` 与 DTO；用 `FakeDictionary` 单测用例，不依赖浏览器。
- 增加数据来源署名常量（About 页使用）。
- 验证：标注纯函数单测覆盖示例粤语句、标点空标注、拉丁字母/数字、多音节字（如「瓩」）、简繁体；集成测试用真实 to-jyutping 检查 銀行→`ngan4 hong4`、行走→`hang4 zau2`、長大/長短、音樂/快樂、重新/重量、愛好/睡覺；未知字（如 `𠮷`）不崩溃；应用层用例用 fake 测试；`pnpm build` 后确认粤拼 chunk gzip ≤300 KB。

**M3 存储适配器与歌曲/录音用例**
- 新增 `src/adapters/storage/IdbSongRepository.ts`、`src/adapters/system/{CryptoIdGenerator,SystemClock}.ts`。
- 新增用例：`createSong`、`deleteSong`、`listSongSummaries`、`saveLineRecording`、`deleteRecording`；实现 `InMemorySongRepository` fake。
- 建库 v1：`songs` / `recordings` / `analyses` / `meta`，索引按数据模型；级联删除、同事务替换录音并清理旧分析、列表统计。
- 验证：用例测试（fake）覆盖创建/删除/替换规则；适配器测试（fake-indexeddb）覆盖 `ArrayBuffer` + MIME 往返、删歌级联、重复替换。

**M4 应用骨架与歌曲库 UI**
- 设计 token、全局样式、HashRouter、`src/app/createServices.ts`（组合根）、`ServicesProvider`、`LibraryPage`、`SongCard`、`CreateSongDialog`、`DeleteSongDialog`、`EmptyState`、`AppHeader`。
- 创建流程解析歌词并入库存档；删除需确认；空状态提供示例歌词一键创建。
- 验证：创建 2 首歌、刷新后仍在、删除后消失；键盘可完成整个流程；浅/深色主题正常；`pnpm check:arch` 确认 UI 未直接依赖 adapters。

**M5 逐句跟读页与标注渲染**
- `SongPage` 调用 `getStudyView`；`JyutpingText`、`LyricLineCard`、`ToneLegend`、进度条；加载中骨架与失败重试。
- Ruby 逐字渲染、标点不标注、声调数字着色；窄屏响应式。
- 验证：示例句逐字标注正确、标点对齐、六声调图例准确；320px 与 375px 宽度下不溢出；读屏只读一遍（aria-label 方案）。

**M6 按句录音与回放**
- `adapters/audio/WebMediaRecorder.ts`：先检查 `isSecureContext`；MIME 候选 webm/opus → ogg/opus → mp4 → webm；不用 timeslice，`stop()` 后组最终 Blob 并转 `ArrayBuffer`；60s 自动停止；用 `performance.now()` 计时长（不依赖 WebM metadata 的 `Infinity`）；AnalyserNode RMS 电平；`finally` 释放所有 track；权限/无设备/占用/约束错误映射为中文文案。`adapters/audio/HtmlAudioPlayback.ts` 从 `ArrayBuffer` + MIME 重建 Blob 与 object URL；实现 `FakeRecorder` 测试替身。
- `ui/hooks/useRecorder.ts`（全局单录音状态机）、`usePlayback.ts`（全局单播放器、object URL 生命周期）、`RecordButton`、`ClipPlayer`、`Timer`、`LevelMeter`。
- 录音停止后调用 `saveLineRecording` 用例；重录替换；删除确认。
- 权限拒绝/无设备/异常映射为中文提示；离开页面取消录音并释放麦克风。
- 验证：adapter 测试 mock `getUserMedia`/`MediaRecorder` 的成功与拒绝路径；hook/组件测试用 `FakeRecorder`；浏览器手动完成录音、回放、重录、删除、刷新持久化；录音时其他录音按钮禁用；播放切换会停止上一段。

**M7 收尾与可访问性**
- 整段录制占位卡、关于/数据来源、`NOTICE.md`、README（启动方式、功能、数据结构、开源署名、声调为词典本调、不处理变调、路线图）、未知字显示 `?` 与提示、空/错状态、prefers-reduced-motion、焦点样式、对比度检查。
- 验证：`pnpm verify` 全绿；更新 `docs/STATUS.md` 与执行清单；OpenSpec archive；Git commit；打 tag `v0.1.0`；按下方手动清单走一遍。

## 协作方式（多 Agent）

结论：**v1 不采用多终端分角色，也不启用 Agent Teams；单主会话负责架构与顺序实现，按需派只读子代理做调研、审查和 UI 评审。**

已核实的形态（本机 Claude Code 2.1.346）：

| 形态 | 启动/机制 | 适用 | 限制 |
| --- | --- | --- | --- |
| 主会话 + 子代理 | Agent 工具；独立上下文、默认后台，只回传摘要 | 调研、代码审查、UI 评审、长命令 | 重新收集上下文，按 token 计费 |
| Agent Teams | `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`；3–5 个 teammate，共享任务列表与邮箱 | 多个真正独立、文件不重叠的工作流 | 实验性、仅交互模式、token 近线性、同文件冲突 |
| 多终端 | `claude --name`、`claude --bg`、`/list-agents` + 消息 | 并行独立任务、专职 reviewer | 你是集成者，容易漂移/冲突 |
| Worktree | `claude -w <name>` / `isolation: worktree` | 风险实验、并行试错 | 必须先是 git 仓库；有合并成本 |
| Workflow | 显式 opt-in（"use a workflow" / ultracode） | 大规模扇出（跨模块生成测试等） | v1 用不上 |

本项目固定流程：
1. M0 完成 Git 基线、`AGENTS.md`/`CLAUDE.md`、OpenSpec、SessionStart hook；每次新会话先读 `docs/STATUS.md`。
2. 主会话先定端口/类型，再按 `domain → application → adapters → ui → app` 顺序实现；跨层改动绝不并行。
3. 只派有边界的只读任务：`Explore` 扫依赖违规、`general-purpose` 查库/API、`architecture-reviewer` 审 diff（只给 Read/Grep/Glob/Bash）。
4. 每个里程碑末：更新 `docs/STATUS.md` → `pnpm verify` → `/code-review`（必要时用 frontend-design 做 UI 评审）→ OpenSpec `/openspec-archive-change` → Git commit；执行清单标记完成。
5. 需要试错时才 `claude -w spike-*`，评估后合并或丢弃；不并行修改同一文件。
6. 成本纪律：简单查找不派代理；子代理必须拿到明确的文件/命令/验收标准，避免空泛报告。
7. 不用多终端分角色；Agent Teams 只在未来出现 3–5 个文件完全不重叠的独立工作流时再评估。

必须单线程：领域模型、端口接口、架构决策、类型/存储 schema 变更、跨层重构、最终集成。适合扇出：独立调研、代码审查、UI 批评、在接口冻结后的测试生成、长命令。

## 测试与验收

自动化（按层）：
- `domain`：歌词解析、标注纯函数、tone 提取。
- `application`：用例 + 内存 fake（创建/删除/替换录音、学习视图组装）。
- `adapters`：fake-indexeddb 存储 CRUD/级联；mock 浏览器录音 API。
- `ui`：关键组件（创建歌曲、Ruby 数量、录音按钮禁用逻辑），只 mock `AppServices`。
- `pnpm typecheck`、`pnpm lint`、`pnpm check:arch`、`pnpm build`；有活动 change 时 `pnpm check:spec`。
- 工程基线：`AGENTS.md`、`CLAUDE.md`、`docs/DEVELOPMENT_PLAN.md`、`docs/STATUS.md`、`docs/adr/`、`openspec/`、`.githooks/`、`.claude/settings.json` 均存在；`git status` 干净；`git log --oneline` 可回溯。
- 会话联动：新开 Claude 会话时，SessionStart hook 输出 `docs/STATUS.md` 摘要、Git 状态与活动 change。
- 不引入 E2E 框架；v1 用浏览器手动验收，控制成本。

手动验收清单（Firefox 130，`http://localhost:5173`，localhost 属安全上下文）：
1. 新建歌曲（标题 + 多行歌词），进入逐句跟读页，逐字粤拼正确，标点无标注。
2. 点击某句录音 → 允许麦克风 → 说话 → 停止 → 回放能听到；电平条有反应；控制台确认实际 MIME，刷新后仍可播放。
3. 临时把最长录音时长设为 5 秒，确认自动停止；重录覆盖旧录音；删除后回放控件消失；刷新页面数据仍在。
4. 录音时其他句的录音按钮禁用；播放另一句时上一段自动停止。
5. 在 Firefox 站点权限中禁用麦克风后重试，出现中文引导且可恢复。
6. 删除歌曲需确认，删除后其录音在 IndexedDB 中被级联清除。
7. 320px / 375px 宽度下布局可用，控件触控尺寸足够；Tab 焦点可见且不被吸顶头遮挡；弹窗可用 Esc 关闭。
8. 深色模式下文字与声调色仍清晰；系统开启“减少动态效果”后无多余动画。
9. 关于页可见 CanCLID ToJyutping / Rime-Cantonese 署名。

## 风险与后续

- **虚拟机麦克风**：当前 VM 有虚拟采集设备，但宿主机麦克风可能未透传（直接 `parec` 测试超时过），表现为录音全是静音。先在浏览器用电平条验证；排查用 `pactl list short sources`、`pavucontrol`、`arecord -d 3 ... && aplay ...`。若静音，在虚拟机设置中启用音频输入，或从宿主机用 `ssh -L 5173:127.0.0.1:5173 zeed@<vm-ip>` 端口转发后在本机浏览器打开（localhost 仍是安全上下文，使用宿主机麦克风）。注意换浏览器后 IndexedDB 数据不共享。
- **粤拼准确率**：`to-jyutping` 声称约 99%，歌词中的俚语/多音字仍可能出错。后续可在每句提供候选读音选择（库已提供 `getJyutpingCandidates` 与 `customize`），v1 不做。
- **许可与署名**：代码 BSD-2-Clause，词典数据 CC BY 4.0；必须在关于页与 `NOTICE.md` 署名，README 同步注明。
- **包体**：粤拼单独 chunk 约 389 KB（gzip 约 280 KB），动态 import，仅进入逐句跟读页时加载；构建时观察 chunk 大小。
- **构建互操作**：Vite 对 `to-jyutping` 的 `browser`/ESM 导出可能有 default 互操作问题；动态 import 用 `default ?? mod` 兜底，必要时配置 alias / `optimizeDeps`。
- **浏览器兼容**：Firefox 130 以 webm/opus 录音；未来 iOS/Safari 会产出 mp4/aac，已按实际 MIME 存储，不写死格式；WebM metadata 时长可能为 `Infinity`，用录音计时器。未来音准分析用 `decodeAudioData` 解码（解码前 clone ArrayBuffer），必要时改为 AudioWorklet 采集 PCM。
- **未知字与变调**：词典未收的字显示 `?`（可选 `unicode-jyutping` 回退，v1 不装）；标注是词典本调，不处理变调，需在 UI 图例与 README 说明。
- **数据安全**：录音只存本地，不上传；浏览器清理站点数据会丢失，后续提供 JSON/录音导出与导入。
- **性能**：逐句标注结果按行 memo；歌曲页一次只加载该歌录音；词典只加载一次。
- **OpenSpec 依赖**：skills 通过 `Bash(openspec:*)` 调全局 CLI，换机器需重装；2.x 命令是 `/openspec-*`（旧 `/opsx:*` 已移除）；必须用 `--scope project` 把 skills 入库，重启会话后生效。
- **记忆漂移**：`docs/STATUS.md` 与执行清单可能过期；每里程碑强制更新，SessionStart hook 只做提示，不替代阅读 `AGENTS.md`。
- **Git 身份**：本机无全局 `user.name/email`；首次提交前确认，或使用仓库本地临时身份并在 STATUS 记录。
- **Hook 可靠性**：SessionStart 脚本必须快速且失败不阻塞会话；用 `update-config` skill 写入后实测输出；Git hooks 不能成为唯一防线，`pnpm verify` 仍是最终门槛。

## 体验打磨循环（固定阶段）

每个里程碑或版本发布后，先由用户在真实浏览器中实际使用，再进入下一功能阶段。打磨不是可选项：

1. 收集具体摩擦：间距、可读性、节奏、焦点、录音流程、文案、可访问性。
2. 建一个 `polish-*` OpenSpec change；不改变行为契约时 `skip_specs: true`。
3. 做最小修复，在 change 中写清 before/after 意图。
4. 验证：`pnpm verify`、组件测试、320/375/桌面宽度、用户在真实浏览器的视觉确认。
5. 提交、归档 change、在 `docs/POLISH.md` 记录本轮；然后才开始下一阶段。

不把无关打磨混进功能分支；保持每轮小、可审查、可回退。

## 持续维护约定

- 每个里程碑或每个 OpenSpec change：更新 `docs/STATUS.md` → `pnpm verify` → archive → commit；重要节点打 tag。
- 依赖升级必须先跑全量校验；提交锁文件；重大版本升级先开分支并记录 ADR，不盲目追新（TS 7 与 typescript-eslint 的冲突就是例子）。
- 新能力固定路径：OpenSpec 规格 → `domain/ports` 接口 → adapter 实现 → fake + tests → UI；禁止在组件里直接接浏览器 API 或第三方库。
- 浏览器/移动端差异只进 adapter；`domain`/`application` 不得引入 DOM、IndexedDB、MediaRecorder、to-jyutping。
- 存储 schema 变更：提升 IndexedDB 版本、写迁移与回滚测试、记录 ADR。
- 文档职责固定：README 面向用户；`docs/DEVELOPMENT_PLAN.md` 是路线图与状态表；`docs/STATUS.md` 是当前快照；`AGENTS.md`/`CLAUDE.md` 面向代理；`openspec/specs` 是行为契约；`docs/adr` 是决策记录。
- 定期检查依赖安全与弃用；本地 Git 保证可回溯，建议后续接远程仓库并加数据导出。

## 后续路线

1. ~~整段录制/回放~~（v0.3 完成；v0.5 退役独立页面与导出，改由原曲跟唱页整段跟唱承担）。
2. ~~LRC 导入与本机原曲/伴奏播放~~（v0.4 完成）。
3. ~~跟原声整段/逐句录音 + 双轨回放~~（v0.5 完成）。
4. 音准比对：`PitchAnalyzer` 接口 + Web Audio 解码 + YIN/pitchy（或 Basic Pitch）提取音高，逐句对比与打分；v0.4 的 `LineTiming` 可作为时间轴。
5. 多音字候选选择、自定义读音覆盖、声调符号显示切换。
6. Capacitor 打包移动端，替换 recorder/storage/file-picker/layered-playback 适配器；数据导入导出。

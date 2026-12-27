# Experience Polish Log

Real-use feedback rounds. Every round becomes a small `polish-*` OpenSpec change, is verified in the browser, and is archived before the next feature phase begins.

## Round P1 — Jyutping spacing

- Date: 2026-12-12
- Feedback (user): 粤拼注音离得太近，两个字之间的距离也偏紧，读起来拥挤。
- Intent: Increase base-character spacing, give each ruby annotation breathing room, and make multi-syllable readings visibly separated.
- Change: `rt` 0.56em → 0.5em; `ruby` inline margins 0.12em; lyric `letter-spacing` 0.01em → 0.09em; explicit 0.32em gap between syllables; line-height 2.35 → 2.45; mobile values adjusted.
- Follow-up: 用户确认间距“可以了”，并要求粤拼字号再大一点点 → `rt` 0.5em → 0.53em，Ruby 边距 0.12em → 0.13em（移动端 0.11em）。
- Verification: `pnpm verify` + component tests; 320/375/desktop layout; final user visual confirmation pending.
- Status: 完成（用户随后继续要求整体页面优化，视为确认；本轮已归档）。
- Next: archive `polish-jyutping-spacing`, then start the next feature phase.

## Round P2 — Apple HIG pass

- Date: 2026-12-12
- Feedback/directive (user): 安装 `tzzs/apple-design-skill`，并用它优化页面。
- Intent: Apply the Apple HIG review lens (adapted to web) without losing the record-sleeve/lyric-notebook identity.
- HIG review: all eight principles have verdicts in `openspec/changes/polish-apple-design/design.md`; the main fixes are content-first library hero, inline mic-permission rationale, button press states, 12px control gaps, 12px Jyutping floor, larger secondary labels, safe-area insets, and wrapping song titles.
- Change: `LibraryPage` compact hero + empty-state CTA dedupe; `SongPage` mic notice; global press states; type/spacing/safe-area updates; project-scoped `apple-design` skill installed (MIT, Markdown only).
- Verification: `pnpm verify` + tests; `pnpm check:spec`; 320/375/desktop layout; user visual confirmation pending.
- Status: 完成（用户继续提出标准发音需求，视为确认并归档）。
- Next: 标准发音功能（`standard-pronunciation`）。

## Round P3 — Wider lyric lines

- Date: 2026-12-12
- Feedback (user): 显示歌词的行有点窄，有的一句歌词还要换行。
- Intent: Give the lyrics the full card width; move the recording/reference controls below the text.
- Change: Study page/header max width 880px → 1120px; line card two-column grid; controls row under lyrics; mobile padding adjusted.
- Verification: `pnpm verify` and 55 tests; desktop/320/375 visual confirmation pending.
- Status: 完成（用户确认“这次可以”）。
- Next: —

## Round P4 — Voice switching clarity

- Date: 2026-12-12
- Feedback (user): 音色设置那里没法切换音色。
- Diagnosis: voice switching only applies to Azure whole-line speech; without a key, or with natural-line disabled, both lines and characters use the single offline male bank. Single-character playback never uses Azure by design.
- Change: disable the voice selector without a key, add inline explanations, add “保存并试听” (persists then plays a sample), and stop playback when settings are saved/cleared.
- Verification: 55 tests and `pnpm verify`; user confirmation pending.
- Status: 完成（用户决定先不调音色；Azure 实测延后，UI 已说明离线男声限制）。


## Round P5 — Workspace chrome + lyric notebook

- Date: 2026-12-13
- Feedback (user): 允许对当前 UI/UX 大改；重点是顶部控件过厚、设置/清除埋在正文、歌词被卡片和说明压下去。
- Intent: slim the workspace, keep music controls reachable, and make the lyric surface feel like a notebook rather than a stack of cards.
- Change: slim sticky header + bottom playback dock + more menu (settings/clear) + tab recording lock; compact library shelf, flat songbook rows, serif display titles, continuous lyric sheets, hover gating; equal workspace title sizes and progress count beside the bar.
- Verification: `pnpm verify` + 123 tests, `pnpm check:spec`; user unified acceptance.
- Status: 完成（用户“验收通过”）。
- Next: cross-tab playback continuity (architecture) or pitch comparison.


## Round P6 — Workspace transitions, dock split, character reading

- Date: 2026-12-13
- Feedback (user): 切换模式时歌名/topbar 会闪、tabs 位置不一致、原曲跟唱底部栏过高，并希望点击歌词汉字听标准音。
- Intent: eliminate top-bar remount flashes, align the two mode headers, split the dock into playback/recording columns, and bring per-character standard reading to 原曲跟唱.
- Change: navigation state carries title/progress/recording count; both loading headers render full chrome; mode tabs moved to the same row order; desktop dock split left playback / right recording; `JyutpingText` per-character playback plus timestamp seek and standard button before lyrics.
- Verification: `pnpm verify` + 126 tests, `pnpm check:spec`; user unified acceptance.
- Status: 完成（用户“验收通过”）。
- Next: shared workspace playback continuity or pitch comparison.

## 手机原曲跟唱高亮行 · 2026-12-25

- 反馈：原曲跟唱的短句占用空间过多，标准读音挤窄歌词，跳转时间单独占行。
- 变更：`polish-reference-lines` 将有时间标记的手机歌词与按钮分成两排，保留字号、点字发音和高亮跟随。
- 验证：同一部手机上的单行高亮区域，旧版已录句约 525 像素，新版未录句约 345 像素。pnpm verify 145 项测试和 check:spec 19 项通过。预览检查已覆盖模拟的 320、375 和桌面宽度，待实际浏览器检查与用户确认。

## Round template

- Date:
- Feedback (user, concrete observation):
- Intent / smallest fix:
- Files changed:
- Verification (`pnpm verify`, tests, widths, browser confirmation):
- Status (`进行中` / `待用户确认` / `完成`):

## 手机预览与窄屏布局（polish-mobile-preview）

开发时无法直接检查手机效果。增加可热更新的尺寸预览及回归提示。320px 下首页标志与模拟状态栏相交、标题落成三行、弹窗取消按钮逐字换行。修正后标志避让系统栏，标题两行，按钮单行。两种练习模式统一窄屏标题间距。已检查 320、375 和桌面宽度，待用户视觉确认及真机验证。

## 逐句跟读小屏排版（polish-reading-layout）

320px 初次进入时，麦克风说明占约 194px，第一句未完整显示。改为 44px 可关闭提示，两个模式同步缩短顶栏，逐句跟读将标准读音移至歌词下方与录音并排。320 × 568 示例首屏显示第一句操作与第二句歌词。已对照 375、393 与桌面，待用户确认。

## 手机歌词字号（polish-reading-type）

用户反馈歌词容易折行。逐句跟读默认汉字从 20.8px 调至 18px，粤拼从 13px 调至 12px，收紧字距并为歌词增加 12px 宽度。浏览器回归检查用内置示例，375/393px 第二句十字应为单行，第一句十二字分成两行各六字。320px 可换行，1280px 保留桌面字号，均无横向溢出。待用户确认。

## 逐句跟读行距（polish-reading-spacing）

按反馈将手机端行高由 2.4 调至 2.2，操作行间距由 8px 减至 4px。375 和 393px 内置示例第一句两行、第二句单行，操作区均高 44px。320px 双行无溢出，桌面保持原间距。待用户视觉确认。

## 手机原曲跟唱（polish-reference-dock、polish-reference-lines）

底栏压缩为两行，有时间标记的歌词把时间和整句读音移入操作行。用户已确认 build 6 的整体布局，保留当前尺寸。待补浏览器多宽度检查和已录句对照。

## 歌曲库署名（polish-library-contact）

在版本下方用英文 Author 和 Email 显示署名与邮箱。沿用页脚样式，空间不足时分行，邮箱文字允许选中。空库与已有歌曲均有组件测试。待多宽度检查和用户视觉确认。

## 歌曲库布局（polish-library-layout）

歌名移至首行，更新日期放在下方，删除按钮移至右上角。进度条、句数和练习入口同排。页脚将录音说明和粤拼来源分行，版本与链接、英文署名与邮箱各成一组。真机同一首歌的卡片高度减少约 30%，进度保留。离线 WebKit 组件检查覆盖空库、长标题、三位数进度和无歌词状态，320、375、1280px 均通过。待用户视觉确认。

## 歌曲库两行页脚（polish-library-about）

用户反馈四行文字分散，选定 C 方案。第一行保留英文署名和邮箱，第二行显示版本与「关于与隐私」。详细说明和链接默认收起。真机确认两行，原有进度保留。离线 WebKit 已验证空库和多首歌曲下 320、375、1280px 的回车展开和点击收起。待用户视觉确认。

## iOS 文件选择（polish-ios-file-picker）

build 2 真机的系统「文件」把本机 MP3 和 LRC 显示为灰色。两个入口在 iOS 上都改为先选文件、再在应用内校验，保留已选内容及现有大小限制。7 项新增回归测试、21 项原曲跟唱组件测试通过。WebKit 模拟 iOS 平台验证 320、375、1280px 下选取、取消、误选、保存时间轴均正常，无横向溢出。2026-12-27，用户在 iPhone 的 build 3 复测「我的 iPhone → 歌曲」中的原文件，确认两个文件均可选择，保存、播放和歌词高亮正常。本轮完成。

## iOS 有线耳机回放（polish-ios-headphone-playback）

build 3 的录音人声仅左耳有声，原曲双耳正常，回放跟唱时原声音量调节无效。iOS 在播放时将人声居中，原声经独立增益节点输出，既有录音无需重录。新增 3 项回归测试。桌面 WebKit 三种宽度下验证双耳人声、调节、静音及恢复通过。第一轮真机复测未通过，见下文。

### 第二轮 · 双声道人声副本

用户更正后确认录音仍仅左耳有声。改为回放前写出临时双声道 WAV，每帧的人声都写入左右两个声道，保留原始录音和独立原曲增益。桌面 WebKit 已检查实际传给媒体元素的数据，含单声道、单侧有声和有损编码。用户补充原声调回 100% 仍无声。跟唱改用独立解码的原声，音量恢复、暂停跳转和停止已在桌面 WebKit 验证。2026-12-28，用户在 iPhone 上确认双耳人声正常，跟唱原声音量从 100% 调至 0% 后再回到 100%，静音和恢复均正常。本轮完成。

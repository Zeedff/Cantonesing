# Proposal

## Why

用户安装了 `apple-design`（Apple HIG 参考 skill）并要求用它优化页面。现有界面已经可用、对比度与触控尺寸达标，但用 HIG 的八条原则复核后仍有几处可改进：有歌曲时首页英雄区把歌曲推得太靠下、首次录音前缺少权限理由、部分次要文字偏小、按钮缺按下反馈、控制间距与安全区还可以更稳。

## What Changes

- 歌曲库有内容时使用紧凑英雄区，让歌曲列表更早进入视野；空状态隐藏重复的头部“新建歌曲”，只保留空状态主按钮。
- 学习页在首次录音前显示麦克风权限与本地存储说明，录音成功后自动消失。
- 按钮增加按下状态；控制区间距从 8px 提到 12px。
- 为粤拼注音设置 12px 下限，提升次要文字字号，避免小屏过小。
- 增加顶部/底部 safe-area inset，允许歌曲标题换行而不截断。
- 仅视觉与交互细节，不改变行为契约，因此 `skip_specs: true`。

## Capabilities

### New Capabilities

（无；纯 UI 打磨。）

### Modified Capabilities

（无；行为契约不变。）

## Impact

- `src/ui/pages/LibraryPage*`、`src/ui/pages/SongPage*`、`src/ui/components/**`、`src/ui/styles/global.css`。
- 新增项目级 skill：`.agents/skills/apple-design`（MIT，Markdown 参考）。
- 组件测试更新：首次录音说明出现/消失。

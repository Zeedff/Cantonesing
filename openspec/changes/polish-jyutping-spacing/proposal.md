# Proposal

## Why

真实使用反馈：逐字粤拼注音之间太挤，汉字之间的距离也偏紧，长读音（如 `zoeng2`、`cin1 ngaa5`）容易连在一起，影响跟读。先解决可读性，再进入下一功能阶段。

## What Changes

- 增大歌词基础字距与 Ruby 单元之间的间距。
- 略缩小 `rt` 字号，给相邻注音留出空间；用户确认间距后，再把 `rt` 从 0.5em 微调到 0.53em，并同步把 Ruby 边距从 0.12em 调到 0.13em。
- 多音节读音之间加入明确间隔，而不是依赖被 HTML 折叠的空格。
- 增大行高，避免上下行 Ruby 碰撞。
- 仅调整样式与 Ruby 内部标记，不改变歌词解析、读音内容或录音行为；因此 `skip_specs: true`。

## Capabilities

### New Capabilities

（无；纯视觉/排版打磨。）

### Modified Capabilities

（无；行为契约不变。）

## Impact

- `src/ui/components/lyrics/JyutpingText.tsx` 与 `JyutpingText.module.css`。
- 组件测试、构建与浏览器视觉确认。

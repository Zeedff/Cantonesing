# Proposal

## Why

真实使用反馈：学习页的歌词行偏窄，有些句子需要提前换行。右侧录音/回放/删除控件占用了较多横向空间，限制了 Ruby 歌词的可读宽度。

## What Changes

- 学习页头部与内容最大宽度从 880px 提升到 1120px。
- 每句的录音/回放/删除/标准音控件从歌词右侧移到歌词下方，让歌词占满卡片宽度。
- 窄屏间距与内边距同步调整；不改变任何播放、录音或标注行为。
- `skip_specs: true`，纯布局与可读性调整。

## Capabilities

### New Capabilities

（无。）

### Modified Capabilities

（无；行为契约不变。）

## Impact

- `src/ui/pages/SongPage.module.css`
- `src/ui/components/lyrics/LyricLineCard.module.css`

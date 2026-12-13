# Design

## Direction

把“歌曲库”做成 songbook 的目录页，把歌词做成连续纸面，而不是一组 SaaS 卡片。

## Tokens

- 颜色沿用现有 paper/ink/cinnabar；不新增高饱和装饰色。六声调色继续只承担数据。
- 字体新增 `--font-display: "Noto Serif CJK HK", "Noto Serif CJK SC", "Songti SC", serif`；只用于歌曲名、页面标题、空状态标题，UI 与粤拼仍用现有 sans/Noto Sans CJK。
- 纸张：`--color-surface-raised`；分隔线：`--color-outline`；active：primary 4–7% tint；录制：error 5% tint + 左侧 inset。

## Layout

```text
歌曲库（有歌曲时）
[brand]                         [新建歌曲]
歌曲库 3 首
────────────────────────────────
  歌名（serif）         已录 3/12  [进入练习] [删除]
────────────────────────────────
  歌名 ...
```

```text
歌词 sheet
┌────────────────────────────────────┐
│ 01  🔊  歌詞 ruby ...      0:01    │
│      [录音] [回放] 0:03 [删除]      │
├────────────────────────────────────┤
│ 02  🔊  歌詞 ...                   │
└────────────────────────────────────┘
```

- 左对齐、单列；歌词阅读宽度维持现有页面宽度，不缩回窄栏。
- 行与行用 hairline；active 行用整行淡底 + 3px 左 inset；不再每行一个圆角卡。
- 歌曲库有内容时不显示 marketing hero；空状态保留大标题。
- 删除英文 eyebrow 标签（Cantonese song practice / Your first song / New song）。

## Critique / restraint

- 保留 warm paper + cinnabar，但把“纸张”用于连续歌词 sheet，而不是复制卡片；衬线只出现在标题，避免变成通用 editorial 模板。
- 不为每首歌添加随机封套色块；歌曲名、进度和 hairline 已经足够。
- 不做入场动画；这是高频工作区。

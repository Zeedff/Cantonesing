# Design

## Context

`JyutpingText` renders one `<ruby>` per Han code point with `<rt>` above it. Long Jyutping readings are wider than the base character, so adjacent annotations visually collide. The user wants more air between both the base characters and the annotations.

## Goals / Non-Goals

**Goals:** readable spacing at desktop and 320/375px widths without changing parsing or behavior.

**Non-Goals:** changing tone colors, font choice, line wrapping rules, or the annotation content.

## Decisions

- Increase lyric `letter-spacing` from 0.01em to 0.09em and add 0.12em inline margins to each `ruby`.
- Reduce `rt` from 0.56em to 0.5em initially; after the user confirmed the spacing, raise it slightly to 0.53em and increase ruby margins to 0.13em so the larger labels keep their breathing room. Keep `letter-spacing: 0` and `white-space: nowrap`.
- Replace the literal space between multi-syllable readings with an explicit 0.32em inline gap so it cannot collapse.
- Increase line-height to 2.45 to prevent vertical collisions; use 2.3/0.07em on narrow screens.
- Keep `ruby-align: center` and native ruby semantics; do not override `rt` display.

## Risks / Trade-offs

- Lyrics occupy more horizontal space and wrap sooner; acceptable for readability.
- Very long readings may still be tight at 320px; the explicit syllable gap and user confirmation determine whether a second iteration is needed.

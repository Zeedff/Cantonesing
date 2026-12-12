# Experience Polish Log

Real-use feedback rounds. Every round becomes a small `polish-*` OpenSpec change, is verified in the browser, and is archived before the next feature phase begins.

## Round P1 — Jyutping spacing

- Date: 2026-12-12
- Feedback (user): 粤拼注音离得太近，两个字之间的距离也偏紧，读起来拥挤。
- Intent: Increase base-character spacing, give each ruby annotation breathing room, and make multi-syllable readings visibly separated.
- Change: `rt` 0.56em → 0.5em; `ruby` inline margins 0.12em; lyric `letter-spacing` 0.01em → 0.09em; explicit 0.32em gap between syllables; line-height 2.35 → 2.45; mobile values adjusted.
- Follow-up: 用户确认间距“可以了”，并要求粤拼字号再大一点点 → `rt` 0.5em → 0.53em，Ruby 边距 0.12em → 0.13em（移动端 0.11em）。
- Verification: `pnpm verify` + component tests; 320/375/desktop layout; final user visual confirmation pending.
- Status: awaiting final visual confirmation of the slightly larger labels.
- Next: archive `polish-jyutping-spacing`, then start the next feature phase.

## Round template

- Date:
- Feedback (user, concrete observation):
- Intent / smallest fix:
- Files changed:
- Verification (`pnpm verify`, tests, widths, browser confirmation):
- Status (`进行中` / `待用户确认` / `完成`):

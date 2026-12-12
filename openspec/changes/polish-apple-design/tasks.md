# Tasks

## 1. Apple HIG polish

- [x] 1.1 Install the `apple-design` skill project-scoped and review all eight HIG principles plus the relevant layout/accessibility/typography/component specs.
- [x] 1.2 Library: compact hero when songs exist and hide the duplicate header create action in the empty state.
- [x] 1.3 Study page: add the first-recording microphone rationale; auto-hide after the first saved recording.
- [x] 1.4 Controls and type: add press states, 12px control gaps, 12px Jyutping floor, larger secondary labels, wrapping song title.
- [x] 1.5 Layout: add top/bottom safe-area insets and verify 320/375/desktop layouts.
- [x] 1.6 Run `pnpm verify` and `pnpm check:spec`; update component tests for the mic notice.
- [ ] 1.7 Ask the user to confirm the Apple-HIG pass in the real browser; then update `docs/POLISH.md`, archive this change, and commit.

## Workflow follow-up

- If the compact hero, permission notice, or type floors need adjustment, iterate within this change before archiving.

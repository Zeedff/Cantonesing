# Design

## Context

`JyutpingText` already supports interactive per-character buttons with roving tabindex. In 原曲跟唱, the line text is currently nested inside the line-wide seek button, so character buttons would be nested buttons. The line timestamp can carry the seek action instead.

## Decisions

- Replace the line-wide seek button with a non-button row; render `JyutpingText` with `onPlayChar`.
- Add a small timestamp button with the existing accessible label `跳到 0:01：歌词` for seeking.
- Reuse `standardPlayback` and `pronunciation.playCharacter`, keying by `std:char:<lineId>:<index>`, exactly like 逐句跟读.
- Standard character playback uses the dedicated pronunciation playback adapter and stops original/take audio first.
- Disable character buttons while recording/saving/importing; no LRC requirement.
- Line highlight also treats an active character as standard-active.

## Risks

- Clicking the line whitespace no longer seeks; the timestamp button is now the seek affordance. This is required to allow nested-free character buttons.

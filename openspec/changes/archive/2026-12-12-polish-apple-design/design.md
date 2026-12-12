# Design

## Context

The app is a browser UI, not a native iOS app, so Apple's HIG is used as a review lens and for concrete accessibility/control specs, adapted to web layout. The `apple-design` skill was installed project-scoped and its `principles`, `layout`, `accessibility`, `typography`, `materials-color`, and `components` references were read before this pass.

## HIG review verdicts

1. **Purpose — conforms, with one fix.** The task is clear, but the library hero delayed the song list for returning users; a compact hero now brings content forward.
2. **Agency — conforms.** Create, delete, and re-record are reversible/confirmed; no guided flow locks the user in.
3. **Responsibility — improved.** A pre-permission notice now explains why the microphone is requested and that audio stays local.
4. **Familiarity — conforms.** Back, add, mic, play/pause, and trash use recognizable icons; cards, dialogs, and recording states stay consistent.
5. **Flexibility — improved.** 320/375px layouts, dark mode, reduced motion, safe-area insets, and a 12px Jyutping floor cover more contexts.
6. **Simplicity — improved.** The duplicate “新建歌曲” primary action is hidden in the empty state; the compact hero removes non-essential copy once songs exist.
7. **Craft — improved.** Buttons have a press state; control gaps are 12px; song titles wrap instead of truncating; secondary text is slightly larger.
8. **Delight — conforms.** The record-sleeve/lyric-notebook identity, tone colors, and restrained motion remain; decoration does not compete with practice.

## Grounded specs

- Hit targets: 44×44 default control size per `references/accessibility.md`; all primary controls remain at least 44px.
- Contrast: AA 4.5:1 for small text; tone digits, muted text, and primary buttons were checked in both themes.
- Spacing: HIG advises roughly 12pt around bezeled controls; line-card control gap is now 12px.
- Safe areas: `env(safe-area-inset-*)` protects future Capacitor/notched layouts.
- Type: the web adaptation floors Jyutping labels at 12px and raises small labels; exact iOS point sizes are not claimed for a browser UI.

## Decisions

- Use a compact hero class rather than a separate page: same identity, content-first when relevant.
- Keep the permission explanation inline and non-blocking; it is a rationale, not a consent gate. The browser still owns the permission prompt.
- Use a global `button:active` scale with a reduced-motion opt-out instead of duplicating press styles per component.
- Hide the header create button only in the empty state; once songs exist it remains the persistent action.

## Risks / Trade-offs

- The 12px Jyutping floor can slightly increase crowding at 320px; the existing ruby margins and user verification decide whether a further spacing iteration is needed.
- Compact hero hides the lede when songs exist; the privacy statement remains in the footer and the mic notice.
- HIG values are adapted for web, not copied as native point sizes.

# Design

## Context

The line card used a three-column grid (index / lyrics / controls), leaving the lyrics with roughly two-thirds of an 880px page. Long Jyutping lines wrapped even on desktop.

## Goals / Non-Goals

**Goals:** give lyrics the full card width at desktop and medium widths; keep controls reachable and 44px.

**Non-Goals:** changing lyrics typography, ruby spacing, recording behavior, or page identity.

## Decisions

- Widen the study page to 1120px, matching a comfortable lyric reading measure.
- Use a two-column card grid (index / content); the content row contains lyrics and a second row of controls.
- Keep the controls left-aligned under the lyrics; on small screens retain the existing compact padding and spacing.

## Risks / Trade-offs

- Cards become taller because controls no longer sit beside the text; acceptable for readability.
- Extremely long lines still wrap naturally; the goal is to stop premature wrapping, not to forbid it.

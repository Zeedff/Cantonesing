# Design

## Context

v1 behavior is already specified and implemented; this change closes the release. See `proposal.md` for motivation.

## Goals / Non-Goals

**Goals:** a reproducible final commit, consistent docs/status, and an annotated `v0.1.0` tag.

**Non-Goals:** changing code behavior, dependencies, data schema, or UI.

## Decisions

- Use `skip_specs: true` because no capability behavior changes.
- Tag the archive commit, not an earlier commit, so the tag includes the final specs and status.
- Keep the tag annotated with a short release message for traceability.
- Do not push: the repository has no remote configured; tagging is local until the user adds one.

## Risks / Trade-offs

- A tag is immutable in normal workflows; if a release-blocking bug appears, ship `v0.1.1` rather than moving the tag.
- The temporary Git identity remains in the release commits; the user can rewrite history before publishing if desired.

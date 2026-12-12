@AGENTS.md

# Claude Code specifics

The imported `AGENTS.md` is the authoritative project contract. This file only adds Claude Code workflow details.

## Before changing code

- For any multi-file, architectural, storage-schema, or dependency change: enter plan mode, read `docs/STATUS.md` and the active OpenSpec change, then get approval before editing.
- For a small, well-scoped fix: proceed, but still run `pnpm verify` before committing.
- Never invent requirements from chat history. If a requirement is missing, write it into the OpenSpec change (or `docs/DEVELOPMENT_PLAN.md`) first.

## Subagents and collaboration

- Default: one main session owns architecture and sequential implementation.
- Delegate only bounded, read-only work: `Explore` for dependency/ownership scans, `claude-code-guide` for Claude Code questions, `architecture-reviewer` for diff review.
- Do not parallelize edits across layers or let two agents touch the same files. Use a git worktree only for an isolated spike, then merge or discard.
- Do not enable Agent Teams for this project unless the user explicitly asks and the work has 3–5 disjoint file ownership areas.

## UI work

- For M4/M5/M7, invoke `/frontend-design:frontend-design` before styling; use the "record sleeve / lyric notebook" brief, not a generic SaaS layout.
- Respect the tone-color, ruby, focus, contrast, reduced-motion, and 320px-width rules in `AGENTS.md` and the plan.

## Verification and commits

- Use `pnpm verify` as the final gate. Use `/code-review` on milestone diffs when useful.
- Do not create commits automatically after every edit. Commit at verifiable checkpoints, with the required `Co-Authored-By` trailer.
- Update `docs/STATUS.md` and the `docs/DEVELOPMENT_PLAN.md` status table before each checkpoint commit.
- The SessionStart hook prints the current status, git state, and active OpenSpec changes; use it, but still read the files it summarizes.

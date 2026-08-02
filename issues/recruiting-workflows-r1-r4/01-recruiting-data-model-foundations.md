**Local ID:** L1 · **Type:** AFK
**Source:** `ORC-Recruiting-Workflows-PRD.md` §3 (Data-model deltas)

## What to build

Add the additive type deltas that every later recruiting slice depends on. No new UI, no new rendering — this is the shared vocabulary in `src/types/index.ts` (and the pattern type) that later slices build on.

- `NodeCategory`: add `'state'`.
- `GroupType`: add `'phase'` (theme tokens land in L2, not here).
- `WireIntent`: add `'transition'` and `'trigger'`.
- `RecruitingActionType`, `RecruitingAction`, `RecruitingMeta` interfaces exactly as specified in the PRD.
- `OrcNode.recruiting?: RecruitingMeta` (optional).
- `Design.mode?: 'integration' | 'recruiting'` (optional, default `'integration'` when absent).
- `PatternNode` (or equivalent pattern-node type): add `parentIdx?: number` for group containment (needed by L4, defined here since it's a schema delta).
- Storage: bump `orc.schemaVersion` only if it hasn't already moved past `"3"` for other reasons; migration in `initStorage()` stays additive (no transform needed — absent `mode`/`recruiting`/`parentIdx` is valid and behaves as today).

## Acceptance criteria

- [ ] `npm run typecheck` passes with the new types in place.
- [ ] `npm run build` passes with no size regression beyond the trivial type-only delta.
- [ ] A design saved *before* this change loads correctly after it (localStorage round-trip), with no `mode`/`recruiting` fields, and behaves identically to today — confirmed live in the dev server, not just by inspection.
- [ ] No existing type usage (`OrcNode`, `Design`, pattern types) breaks — a `grep`/typecheck pass across `store/`, `components/`, `nodes/` confirms nothing assumed the old closed union types.

## Blocked by

None — can start immediately.

**Local ID:** L6 · **Type:** AFK
**Source:** `ORC-Recruiting-Workflows-PRD.md` §R3 (State actions & integration triggers) — data/editor half only; badges and trigger wires are L7.

## What to build

The Actions editor in the FieldPanel for state nodes — pure CRUD over the `RecruitingAction[]` array already typed in L1. No canvas rendering changes in this slice (no badges, no trigger wires — that's L7, deliberately split so this slice is independently testable via the exported design JSON).

- FieldPanel, state node "Recruiting" section (from L3): add an Actions editor — add/remove `RecruitingAction`s.
- Per action: `type` (dropdown over `RecruitingActionType`), `event` (`onEnter | onLeave | onEvent`), optional `condition` (free text, e.g. "if country = US" — no structured fast-formula editor, explicitly out of scope per the PRD), and for integration-bearing types (`initiateBackgroundCheck`, `requestAssessment`, `requestTaxCredit`, `addPendingWorker`) a `targetNodeId` picker over existing capability/system nodes in the design. ("Create one" inline creation is a nicety, not required for acceptance — note if deferred.)
- Persist through the existing save/design pipeline (`recruiting.actions` on the state's `OrcNode`).

## Acceptance criteria

- [ ] Selecting a state node shows its current actions list (empty by default) with add/remove controls.
- [ ] Adding an "Initiate Background Check" action with `event: onEnter`, a condition string, and a `targetNodeId` pointing at an existing vendor node persists correctly — verified via Export JSON, not just the UI re-rendering the same in-memory state.
- [ ] Removing an action removes it from the exported design.
- [ ] Non-integration action types (`move`, `sendNotification`, `sendInterviewInvite`, `requestInformation`) don't show/require a `targetNodeId` field.
- [ ] Actions survive save/reload.
- [ ] No regression to the rest of the FieldPanel for state, phase, capability, or system nodes.

## Blocked by

- Blocked by L5 (`05-quality-gate-vocabulary-phase-lane-regression.md`)

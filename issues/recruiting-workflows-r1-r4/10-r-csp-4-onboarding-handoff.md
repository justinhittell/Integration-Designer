**Local ID:** L10 · **Type:** AFK
**Source:** `ORC-Recruiting-Workflows-PRD.md` §R4, R-CSP-4 (Onboarding Handoff — the recruiting-to-HR boundary)

## What to build

Seed `R-CSP-4` — "Onboarding Handoff" — in `data/seededPatterns.ts`: HR phase entry → `addPendingWorker` action → HCM (Add Pending Worker API / HDL) **and** a trigger to an Onboarding Journey (Oracle Journeys).

- Nodes: `Oracle Fusion / HCM` (`kind:'OracleFusionHCM'`), `Pending Worker` (`kind:'PendingWorker'`), `OnboardingJourneys` system node.
- State action on HR phase entry: `{type:'addPendingWorker', event:'onEnter', targetNodeId: HCM}`.
- Trigger wires: HR-entry state → HCM (pending worker creation); HR-entry state (or `Accepted`, per the PRD's flow) → OnboardingJourneys.
- Note in the pattern's `gotchas[]` (existing pattern field, per the tool's convention): external vs. internal candidate paths differ; pending-worker creation vs. full hire; keep person-record keys consistent across ORC → HCM.

## Acceptance criteria

- [ ] Pattern instantiates with the HR phase, entry state, both trigger wires (HCM + Journeys), and correctly parented nodes.
- [ ] Trigger wires participate in the security overlay/spec generator.
- [ ] Pattern's `gotchas[]` renders in the Spec Generator's Pattern Gotchas section like existing patterns (verify the heuristic matcher in `SpecGenerator` picks it up by node kind — may need the matching logic updated if it doesn't already cover `PendingWorker`/`OnboardingJourneys` kinds).
- [ ] Works in both dark and Redwood themes.
- [ ] Pattern ID `R-CSP-4` is stable and doesn't collide with existing pattern IDs.

## Blocked by

- Blocked by L4 (`04-pattern-group-containment-insert-standard-csp.md`), L7 (`07-action-badges-trigger-wires.md`)

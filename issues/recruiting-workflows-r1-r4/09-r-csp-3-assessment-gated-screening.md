**Local ID:** L9 · **Type:** AFK
**Source:** `ORC-Recruiting-Workflows-PRD.md` §R4, R-CSP-3 (brief)

## What to build

Seed `R-CSP-3` — "Assessment-Gated Screening" — in `data/seededPatterns.ts`, per the PRD's brief description: Screening phase entry → `requestAssessment` action → an Assessment vendor node (via REST/OIC) → results event → conditional `move` action to `Selected for Interview`; fail path → `Rejected by Employer`.

- Nodes: an `AssessmentVendor` system node, plus the REST/OIC capability node it goes through (reuse existing `RESTAPICall`/`OICIntegration` kinds — no new capability kind needed).
- State action: Screening entry state gets `{type:'requestAssessment', event:'onEnter', targetNodeId: <REST or OIC node>}`.
- Trigger wire from the Screening entry state to that capability node, then a normal `dataflow` wire on to the vendor (the vendor call itself isn't a "trigger" from a state — only the action-bearing hop is).
- Condition text on the conditional move, e.g. `"if assessment score >= threshold"`.

## Acceptance criteria

- [ ] Pattern instantiates with the Screening phase, entry state, assessment action, trigger wire, and vendor node correctly connected.
- [ ] Trigger wire participates in the security overlay/spec generator like any other (same as L8's pattern — this is the smaller/second example, confirming the mechanism generalizes beyond R-CSP-2).
- [ ] Fail path (`Rejected by Employer`) is present and reachable per the existing terminal-state convention.
- [ ] Works in both dark and Redwood themes.
- [ ] Pattern ID `R-CSP-3` is stable and doesn't collide with existing pattern IDs.

## Blocked by

- Blocked by L4 (`04-pattern-group-containment-insert-standard-csp.md`), L7 (`07-action-badges-trigger-wires.md`)

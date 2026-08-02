**Local ID:** L8 · **Type:** AFK
**Source:** `ORC-Recruiting-Workflows-PRD.md` §R4, R-CSP-2 (the star pattern)

## What to build

Seed `R-CSP-2` — "Offer + Background Check Integration" — in `data/seededPatterns.ts`, exactly as specified in the PRD:

- Reuses R-CSP-1's Offer/HR phases.
- Adds nodes: `HireRight` (`kind:'BackgroundCheckVendor'`, `security:{auth:'APIKey'}`), `OIC Integration` (`kind:'OICIntegration'`, `security:{auth:'OAuth2-ClientCreds'}`), `Oracle Fusion / HCM` (`kind:'OracleFusionHCM'`), `Pending Worker` (`kind:'PendingWorker'`).
- State actions: the pre-hire/screening state gets `{type:'initiateBackgroundCheck', event:'onEnter', condition:'US only', targetNodeId: OIC}`; `Accepted` gets `{type:'moveToHR', event:'onEnter'}` and `{type:'addPendingWorker', event:'onEnter', targetNodeId: HCM}`.
- Trigger wires (`intent:'trigger'`, dashed): screening state → OIC; OIC → HireRight (carries PII, needs auth per the pattern's security config); HireRight → OIC (async result callback); Accepted → HCM.

## Acceptance criteria

- [ ] Pattern instantiates with phases as lanes (reusing R-CSP-1's layout), states correctly parented, and all four trigger wires drawn to the right targets.
- [ ] Security overlay correctly flags the PII-bearing HireRight/OIC hop per the pattern's configured `security` (this is the pattern's whole point — verify it actually lights up, don't just eyeball the wire).
- [ ] Generated spec (existing Spec Generator, unmodified — R6 is out of scope) produces a sane per-hop entry for each trigger wire.
- [ ] Works in both dark and Redwood themes.
- [ ] Pattern ID `R-CSP-2` is stable and doesn't collide with existing pattern IDs.

## Blocked by

- Blocked by L4 (`04-pattern-group-containment-insert-standard-csp.md`), L7 (`07-action-badges-trigger-wires.md`)

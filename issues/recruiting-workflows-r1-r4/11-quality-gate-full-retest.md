**Local ID:** L11 · **Type:** AFK (checkpoint — no new product code)
**Source:** `CLAUDE.md` guardrail ("retest everything before handing over control"); `ORC-Recruiting-Workflows-PRD.md` §10 (Retest bar)

## What to build

Nothing new — final gate closing out the R1–R4 issue set. Run through, live, in a real Chrome tab against the dev server:

## Acceptance criteria

- [ ] `npm run typecheck` and `npm run build` both clean; record final `dist` size delta vs. the pre-recruiting baseline.
- [ ] **Golden path, live:** Insert Standard CSP → add a background-check action to the pre-hire state with a HireRight target → confirm the trigger wire draws → toggle Security overlay and confirm PII/auth flags light up correctly → open Generate Spec and confirm it lists the integration hop with mechanism/auth/encryption.
- [ ] All three new patterns (R-CSP-2, R-CSP-3, R-CSP-4) instantiate cleanly, trigger wires correct, no console errors.
- [ ] Dark/Redwood regression check across all recruiting nodes (phase, state, new system/context kinds) and the new patterns.
- [ ] **Regression, explicit:** open several of the original 12 integration patterns and confirm their spec output, security overlay, and validation warnings (V-001–V-006) are byte-for-byte the same in intent as before this PRD's work — recruiting must be provably additive.
- [ ] A design with no `mode`/`recruiting` fields set (i.e., untouched by any of this work) behaves exactly as it did before R1.
- [ ] No-secrets guardrail spot-check: inspect a few recruiting `actions[]`/`recruiting` fields in an exported design JSON and confirm only labels/node-refs are present, never a credential value.
- [ ] No console errors or warnings across the whole session.
- [ ] Given the new node category + pattern-containment change, do a **second-pass review** of the store's `instantiatePattern`/reparenting logic specifically (per the PRD's own recommendation) — either a fresh read-through or a second reviewer, not just the implementer's own check.

If anything fails, fix it before considering R1–R4 done. This is the last checkpoint before R6/R7 (spec section, journey playback) could reasonably start in a future pass. (There is no R5 — a recruiting-validation slot that was cut; do not build validations.)

## Blocked by

- Blocked by L8 (`08-r-csp-2-offer-background-check.md`), L9 (`09-r-csp-3-assessment-gated-screening.md`), L10 (`10-r-csp-4-onboarding-handoff.md`)

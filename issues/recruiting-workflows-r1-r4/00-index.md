# Recruiting Workflows (R1–R4) — Issue Set

**Status:** Draft, not yet filed to GitHub (`gh` auth was broken when this set was written — see `CLAUDE.md`/session notes). File in dependency order below once auth is restored and a remote repo exists:

```
gh issue create --title "<title>" --body-file issues/recruiting-workflows-r1-r4/<file>.md
```

As each is filed, replace its placeholder local ID (`L1`, `L2`, …) with the real issue number in every file that references it under "Blocked by," then delete the placeholder note.

**Source:** `C:\Integration Toolkit\ORC-Recruiting-Workflows-PRD.md` (Draft v0.1). Scope = Phase 1 "Vocabulary" (R1, R2) + Phase 2 "The bridge" (R3, R4's R-CSP-1/2/3/4), per the PRD's own sequencing table. R-CSP-5/6, R6 (spec generator section), and R7 (journey playback) are out of scope for this pass. (There is no R5 — a recruiting-validation slot that was cut and is not to be built.)

**Locked-in design decisions for this pass** (resolved via session Q&A, override any conflicting PRD "Ideas to vet" language):
1. `state` is its own `NodeCategory`, not a `capability` variant.
2. The Recruiting palette section is always visible, collapsed by default — not gated behind `design.mode === 'recruiting'`.
3. Terminal states (Rejected/Withdrawn) are shown by default on seeded/auto-arranged CSPs — no hide-by-default toggle in this pass.

## Dependency order

| Local ID | File | Title | Type | Blocked by |
|---|---|---|---|---|
| L1 | `01-recruiting-data-model-foundations.md` | Recruiting data model foundations | AFK | None |
| L2 | `02-phase-lanes-group-type-theme-tokens-palette.md` | Phase lanes: group type + theme tokens + palette | AFK | L1 |
| L3 | `03-state-nodes-component-palette-fieldpanel.md` | State nodes: component + palette + FieldPanel | AFK | L1, L2 |
| L4 | `04-pattern-group-containment-insert-standard-csp.md` | Pattern group-containment + "Insert Standard CSP" (R-CSP-1) | AFK | L1, L2, L3 |
| L5 | `05-quality-gate-vocabulary-phase-lane-regression.md` | **Quality gate** — vocabulary & phase-lane regression pass | AFK | L4 |
| L6 | `06-recruiting-actions-data-model-actions-editor.md` | Recruiting actions data model + Actions editor | AFK | L5 |
| L7 | `07-action-badges-trigger-wires.md` | Action badges + trigger wires (the bridge) | AFK | L6 |
| L8 | `08-r-csp-2-offer-background-check.md` | R-CSP-2 pattern: Offer + Background Check | AFK | L4, L7 |
| L9 | `09-r-csp-3-assessment-gated-screening.md` | R-CSP-3 pattern: Assessment-Gated Screening | AFK | L4, L7 |
| L10 | `10-r-csp-4-onboarding-handoff.md` | R-CSP-4 pattern: Onboarding Handoff | AFK | L4, L7 |
| L11 | `11-quality-gate-full-retest.md` | **Quality gate** — full retest (bridge + patterns) | AFK | L8, L9, L10 |

L5 and L11 are hard checkpoints: nothing downstream of them should start (or be merged) until the gate's acceptance criteria are actually run and pass, per `CLAUDE.md`'s "retest everything before handing over control" guardrail.

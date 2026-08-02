# R6 — Spec generator: recruiting section

**Status:** Done, verified live in Chrome, committed.

**Source:** `C:\Integration Toolkit\ORC-Recruiting-Workflows-PRD.md` §R6. Sequencing phase 3 ("Outputs"), no blockers — unlike R5 (needs rescoping, the V-001–V-006 engine it assumed doesn't exist) and R7 (blocked on "E9 flows," which was never scoped past a PRD mention; not in the E1–E7 roadmap).

## Scope

Extend `components/SpecGenerator/index.tsx` so a recruiting design's generated Markdown spec gets two new sections inserted **above** the existing "Integration Hops" section:

1. **`## Recruiting Workflow (Candidate Selection Process: <design name>)`** — one `###` subsection per phase group (`groupType: 'phase'`), sorted by `recruiting.phaseOrder`:
   - `[mandatory]` suffix on the phase heading when `recruiting.mandatory`
   - `- States:` line listing child state nodes (`parentId` = phase id), each annotated `(entry)` / `(approval)` / `(terminal: rejected)` / `(terminal: withdrawn)` per `recruiting.stateType` (normal states unmarked)
   - `- Automated actions:` bullet list, one line per `RecruitingAction` on any state in the phase: `<state> — <Action Label> (<event>[, condition: <condition>]) → fires <target label>` (target clause omitted if no `targetNodeId`)
2. **`## Integrations Fired by the Process`** — the same per-hop rendering as Integration Hops (mechanism, schedule/trigger, intent, data, error/retry), scoped to wires with `intent: 'trigger'` only.

Both sections render only when the design has at least one `groupType: 'phase'` group present — gates on actual node content, not `Design.mode` (which nothing else in the app reads; see `CLAUDE.md`).

**Deliberately out of scope:** the PRD's sketch also shows an `## Open Questions (includes V-R* warnings)` section. No validation engine exists (R5 removed/never rebuilt), so there's nothing to populate it with — omitted rather than stubbed.

## Implementation

- Extracted the existing inline per-wire rendering (mechanism/schedule/intent/data/error-retry) out of the `Integration Hops` loop into a standalone `renderHopLines(wire, nodeMap)` helper, reused by both the new "Integrations Fired" section and the unchanged "Integration Hops" section — so a trigger wire's hop text stays byte-identical in both places, no duplicated logic.
- Added `buildRecruitingWorkflowLines()`, `ACTION_LABELS`, `EVENT_LABELS`, `STATE_TYPE_NOTES` lookup tables.
- No data model or store changes — purely a `SpecGenerator` rendering addition.

## Acceptance (per PRD, verified live)

- Generating a spec from R-CSP-2 (Offer + Background Check) alone lists the Offer/HR phases, their states, the `Initiate Background Check` / `Move to HR` / `Add Pending Worker` actions with correct fired-targets, and a 4-hop "Integrations Fired by the Process" section (Extended→OIC, OIC→HireRight, HireRight→OIC, Accepted→Oracle Fusion/HCM) — matching the same 4 hops under "Integration Hops" plus the one transition wire.
- A plain non-recruiting design (P-OUT-1 Nightly Bulk Extract) produces no "Recruiting Workflow" or "Integrations Fired" sections — no regression to the existing spec shape.
- `npm run typecheck` and `npm run build` both clean (`dist/index.html` 450.39 KB / gzip 137.20 KB, under the ~500 KB PRD ceiling).
- No console errors in either scenario.

## Known test-setup gotcha (not a bug)

Adding **both** "Insert Standard CSP" (R-CSP-1) and R-CSP-2 to the same canvas produces two separate "Offer" and two separate "HR" phase groups — R-CSP-2's design intentionally re-declares its own copy of those phases (see the comment in `seededPatterns.ts`: "Reuses R-CSP-1's Offer/HR phases (0-1)"), but pattern instantiation always mints fresh nodes; there's no merge-by-label step anywhere in the store. The Recruiting Workflow section correctly lists both copies verbatim in that scenario — this is a pre-existing characteristic of the pattern system, not something R6 introduced or should paper over.

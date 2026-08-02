**Local ID:** L3 · **Type:** AFK
**Source:** `ORC-Recruiting-Workflows-PRD.md` §R1 (Recruiting vocabulary)

## What to build

The State node itself, plus the rest of the Recruiting palette (recruiting system/context kinds), plus its FieldPanel section. This is the slice that makes R1's acceptance criterion literally true.

- `nodes/StateNode.tsx`: compact pill/chip, `category:'state'` (own category, per the locked-in decision — not a `capability` variant). Fill takes its color from the owning phase (via `parentId` lookup, same pattern used for other parented nodes). `recruiting.stateType` drives accent treatment: `terminalRejected`/`terminalWithdrawn` → muted/red (O-Red in Redwood), `selected` → advance accent (Ivy), `approval` → distinct treatment, `entry`/`normal` → default. **Do not** implement action badges here — actions don't exist yet (L6/L7); leave the bottom of the pill empty or reserve the space.
- Register `stateNode` in `App.tsx`'s `NODE_TYPES`.
- Palette: add "State" under the "CSP" subsection (alongside Phase from L2). Add "Recruiting systems" subsection: `BackgroundCheckVendor`, `AssessmentVendor`, `TaxCreditVendor`, `JobBoard`, `OnboardingJourneys`, `PendingWorker`, plus context kinds `JobRequisition`, `JobApplication`, `JobOffer`, `CandidatePool` (all `category:'system'` or `'capability'` per the PRD's kind table — reuse existing `SystemNode`/`CapabilityNode` rendering, just new `kind` strings/icons, no new component needed for these).
- FieldPanel: state node gets a "Recruiting" section with a `stateType` dropdown (`entry | normal | selected | terminalRejected | terminalWithdrawn | approval`). (The Actions editor is L6 — not here.)
- Dropping a State onto/into a Phase lane uses the existing E3 drag-to-parent mechanics (`onNodeDragStop` reparenting) — no new interaction code should be needed; verify it, don't reimplement it.

## Acceptance criteria

- [ ] Can drop a Phase (from L2), then drop a State into it — state renders as a themed pill parented to the phase, using the E3 group-drop mechanics unmodified.
- [ ] Each `stateType` renders visibly distinct styling in **both** dark and Redwood themes, verified live.
- [ ] New system/context kinds appear in the palette, are droppable, and render via the existing `SystemNode`/`CapabilityNode` components with correct labels.
- [ ] FieldPanel shows the Recruiting section with `stateType` only when a state node is selected; other node types' FieldPanels are unaffected.
- [ ] State node survives save/reload with its `stateType` and `parentId` intact.

## Blocked by

- Blocked by L1 (`01-recruiting-data-model-foundations.md`), L2 (`02-phase-lanes-group-type-theme-tokens-palette.md`)

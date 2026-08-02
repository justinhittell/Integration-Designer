**Local ID:** L4 · **Type:** AFK
**Source:** `ORC-Recruiting-Workflows-PRD.md` §R2 (auto-arrange, Insert Standard CSP), §R4 (R-CSP-1, required mechanism change)

## What to build

The pattern-containment mechanism (needed by every seeded recruiting pattern from here on) plus the first payoff: a one-click Standard CSP.

- **Pattern group containment:** add optional `parentIdx` to pattern node specs (already typed in L1); `instantiatePattern()` in the store maps `parentIdx` → the freshly-minted phase group's id, same way it currently mints ids for flat node lists. Small, additive change to the store's instantiate function — verify it doesn't disturb existing (non-recruiting) pattern instantiation, which never sets `parentIdx`.
- **Auto-arrange helper ("Arrange as pipeline"):** given phase groups with `recruiting.phaseOrder`, lay them out as equal-width lanes left→right, sized to fit their child states; stack states vertically in a sensible order (entry → normal → selected → terminals at the bottom — terminals are **shown**, not hidden, per the locked-in decision for this pass). Pure geometry, no new layout library (per the PRD's bundle-weight caution).
- **Seed `R-CSP-1`** in `data/seededPatterns.ts`: the five phases (New, Screening, Interview and Selection, Offer[mandatory], HR[mandatory]) with the representative states and forward `intent:'transition'` wires exactly as tabulated in the PRD (§R4, R-CSP-1).
- **"Insert Standard CSP" action** (palette or toolbar, per PRD "vet in R2" — toolbar button is simplest and consistent with existing "New"/"Patterns" buttons): instantiates `R-CSP-1` and immediately runs the arrange helper so it lands pre-arranged, not stacked at the drop point.

## Acceptance criteria

- [ ] "Insert Standard CSP" drops five ordered lanes (New → Screening → Interview and Selection → Offer → HR) with their representative states, pre-arranged left-to-right by `phaseOrder`.
- [ ] Offer and HR visually show the mandatory accent stripe (from L2).
- [ ] Forward transition wires render between the "Selected for X" states and the next phase's entry state.
- [ ] "Arrange as pipeline" re-tidies the layout after a user manually drags states/phases out of order — verified by dragging a state, then re-running arrange.
- [ ] Works correctly in both dark and Redwood themes, verified live.
- [ ] Existing (non-recruiting) pattern instantiation is unaffected — instantiate one of the 12 pre-existing seeded integration patterns and confirm no `parentId`/positioning regression.

## Blocked by

- Blocked by L1 (`01-recruiting-data-model-foundations.md`), L2 (`02-phase-lanes-group-type-theme-tokens-palette.md`), L3 (`03-state-nodes-component-palette-fieldpanel.md`)

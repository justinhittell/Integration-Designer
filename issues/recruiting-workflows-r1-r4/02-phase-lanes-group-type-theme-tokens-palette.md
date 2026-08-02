**Local ID:** L2 · **Type:** AFK
**Source:** `ORC-Recruiting-Workflows-PRD.md` §R2 (Phase lanes & CSP layout)

## What to build

Make `'phase'` a real, themed group type and expose it in the palette, so a user can drop a phase lane onto the canvas. This is the container half of R2 — the auto-arrange helper and "Insert Standard CSP" action are L4, not here.

- Add `'phase'` tokens to **both** `DARK_GROUPS` and `REDWOOD_GROUPS` in `theme/index.ts` (required, not optional — `GroupTokenSet` is `Record<GroupType, GroupTokens>` so a missing key is a type error, not a silent gap). Redwood: tall lane, `fill: neutral1`, `stroke: neutral3`, solid 1pt, label top-center bold. Dark: a reasonable analog (no official Oracle dark-mode spec, same approach E3 used for other group tokens).
- Mandatory-phase visual marker: phase groups with `recruiting.mandatory === true` (Offer, HR) get a Sienna accent stripe, per the PRD, distinguishing "can't remove" phases.
- Recruiting palette section, **always visible, collapsed by default** (locked-in decision — do not gate behind `design.mode`). Add the Phase group entry under a "CSP" subsection. (State entry and the "Standard 5 phases" one-click action are L3/L4 — this slice only needs Phase to exist in the palette so it's independently droppable and demoable.)
- FieldPanel: phase group gets a "Recruiting" section with `phaseOrder` (number) and `mandatory` (boolean) fields.

## Acceptance criteria

- [ ] Dropping "Phase" from the palette creates a `groupType:'phase'` group node on the canvas, resizable via the existing `GroupNode`/`NodeResizer` machinery (E3) with no new component needed.
- [ ] Phase lane renders correctly in both dark and Redwood themes — verified live in the browser, not just by reading token values.
- [ ] Setting `mandatory: true` on a phase via FieldPanel shows the Sienna accent stripe; unmarking removes it.
- [ ] `phaseOrder` and `mandatory` fields persist through save/reload.
- [ ] Recruiting palette section is visible and collapsed on a fresh/default design (not gated on `design.mode`).
- [ ] Existing non-phase groups (Location/Physical from E3) are visually unaffected — no shared-token regression.

## Blocked by

- Blocked by L1 (`01-recruiting-data-model-foundations.md`)

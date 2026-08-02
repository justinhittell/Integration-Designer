**Local ID:** L5 · **Type:** AFK (checkpoint — no new product code)
**Source:** `CLAUDE.md` guardrail ("retest everything before handing over control"), applied as an explicit checkpoint between Phase 1 (vocabulary) and Phase 2 (the bridge).

## What to build

Nothing new — this is a hard stop-and-verify gate. Nothing in L6–L10 should start until this passes. The point is to catch formatting/layout/regression drift from L1–L4 (new group type, new node category, new palette section, new pattern-instantiation path) before building more on top of it.

Run through, live, in a real Chrome tab against the dev server (not just code review):

## Acceptance criteria

- [ ] `npm run typecheck` and `npm run build` both clean; note the `dist` size delta vs. pre-R1 baseline (should be small — a few new components + one pattern).
- [ ] Fresh design → "Insert Standard CSP" → visually inspect: five lanes, correct order, mandatory stripe on Offer/HR, states styled per `stateType`, transitions drawn. Check in **both** dark and Redwood themes (toggle live, don't just read theme tokens).
- [ ] Zoom/pan/fit-view with the Standard CSP on canvas — confirm no clipped labels, no overlapping pills, no z-order weirdness (recall the region-covering-nodes bug fixed earlier this session — specifically check phase lanes don't bury their own or unrelated states).
- [ ] Drag a state between phases, drag a phase itself, resize a phase lane — confirm no visual corruption or lost children (same class of check as E3's original QA).
- [ ] Open **three or four of the pre-existing 12 integration patterns** (non-recruiting) and confirm they still look and behave exactly as before — no shared-component regression from the new `stateNode`/`groupType:'phase'` additions. This is the actual "formatting hasn't gone wacky" check: the recruiting work must be provably inert for anyone not touching it.
- [ ] PNG export of a Standard-CSP design — download and visually inspect, confirm it matches on-screen rendering in the active theme.
- [ ] Reload the page — confirm the full recruiting design (phases, states, `stateType`, `phaseOrder`, `mandatory`) round-trips through localStorage correctly.
- [ ] No console errors or warnings during any of the above (check `read_console_messages`, not just the visible screen).

If anything fails, fix it as part of closing this issue (or file a follow-up and block L6 on it) — don't let it slide into Phase 2 work.

## Blocked by

- Blocked by L4 (`04-pattern-group-containment-insert-standard-csp.md`)

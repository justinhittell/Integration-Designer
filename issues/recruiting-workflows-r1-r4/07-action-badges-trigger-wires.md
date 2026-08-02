**Local ID:** L7 · **Type:** AFK
**Source:** `ORC-Recruiting-Workflows-PRD.md` §R3 (State actions & integration triggers) — the differentiator.

## What to build

The actual bridge: actions become visible on the canvas, and integration-bearing actions draw a real, security-aware wire to their target. This is the headline mechanic of the whole PRD.

- **Action badges** on the state pill (bottom, per L3's reserved space): one small icon per action (🔔 notify, 📅 interview, 📝 assessment, 🛡️ background check, 💳 tax credit, 👤 add pending worker, ➡️ move). Hover shows `event` + `condition`.
- **Trigger wires:** for any `RecruitingAction` with a `targetNodeId`, render/maintain an `intent:'trigger'` `OrcWire` (dashed, distinct accent — Ocean per the PRD) from the state to the target. These must be **real `OrcWire`s** in the design's `wires[]`, not a decorative overlay — they need to flow through the existing security overlay, validation, and spec generator unchanged.
- **Sync behavior:** adding an action with a `targetNodeId` creates its trigger wire; removing the action (or clearing its `targetNodeId`) removes the wire. Editing `targetNodeId` re-targets the wire rather than leaving a stale one.
- **Security tie-in:** the trigger wire and its vendor/target node use `security` exactly like any other integration hop (no special-casing) — this is what makes "Initiate Background Check → HireRight" light up PII/auth warnings correctly.
- Explicitly **out of scope**: auto-creating a whole mini-pattern (state → OIC → vendor → async callback) when an action is added. Bare single-hop trigger wire only — the PRD flags the mini-pattern as a "nicety to vet," not a requirement.

## Acceptance criteria

- [ ] Adding an "Initiate Background Check" action to a state, targeting an existing HireRight (`BackgroundCheckVendor`) node, draws a dashed Ocean-accent trigger wire from the state to that node.
- [ ] The trigger wire shows up in the Security overlay exactly like a normal wire (encryption/auth badges) when the overlay is on.
- [ ] Setting `auth: None` or `encryption: none` on that trigger wire/vendor node fires the existing V-002/V-001 warnings (no new validation rule needed — confirms the wire is "real," not decorative).
- [ ] Removing the action removes its trigger wire; the target node itself is untouched.
- [ ] Action badges render on the state pill in both dark and Redwood themes; hover tooltip shows event + condition.
- [ ] Existing non-recruiting wires/validation are unaffected.

## Blocked by

- Blocked by L6 (`06-recruiting-actions-data-model-actions-editor.md`)

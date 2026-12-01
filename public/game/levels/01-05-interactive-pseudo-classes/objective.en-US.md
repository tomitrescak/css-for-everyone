## Mission: open the gates, collect the gem, and leave through the portal

The runner moves on its own after **Play**. Two **STOP** gates hold it back, and a timed row of spikes waits behind each one. Spikes are lethal and rise and fall on a fixed 4-second cycle. The starter leaves every gate closed, so an unchanged run stops at the first gate.

The route is a straight run:

1. **Gates and spikes.** A red `.gate` stops the runner. Change its colour **while the pointer is over it** so the runner walks on, and do it when the spikes behind it are down. Keep the pointer on the gate until the runner has left it; once the colour returns to red the gate stops the runner again.
2. **The teleport.** The orange `.tele-high` teleport sends the runner straight to the orange exit pad, past the gem. Click the teleport to give it focus and use `:focus` to change its colour to the purple of the lower pad. The runner then lands on the lower row, collects the gem, and a blue teleport carries it back to the start pad.
3. **Switch it off again.** Back at the start the runner must pass both gates again. Click somewhere else so the teleport loses focus, its colour flips back to orange, and the runner reaches the orange exit pad and the portal. A teleport that stays purple sends the runner to the lower row forever.

The **Rules** tab lists the exact restrictions. A gate, a teleport, or a pad is changed only by colour: hiding, moving, resizing, or animating the spikes is blocked. The colours that pair teleports with pads are the starter's `background-color` values, so read them in the CSS tab.

### Success criteria

- Hover opens each gate at a moment when the spikes behind it are down; the runner reaches the portal alive.
- Collect the **gem** on the lower row by focusing the high teleport before the runner reaches it.
- Remove the focus before the runner reaches the teleport the second time.
- Keep CSS within the **22-point budget**. Each selector costs 2 points and each declaration costs 1. The starter uses 16 points. The HTML is read-only.

This level needs a mouse and real-time action. Hover is unreliable on touch screens. Lower the **Game speed** in the player preferences if the timing is too tight. The solution preview does not automate hover or focus; the runner must experience each state during a run.

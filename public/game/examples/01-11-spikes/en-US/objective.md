## Mission: cross both spike modes

The HTML is fixed. Add CSS that retracts both manual spikes while the `.switch` is focused, then tune the automatic spike's animation delay so it is lowered when the runner reaches it. The starter does not include the focus rule yet, so focusing the switch alone will not lower the spikes until you add that CSS.

Press **Play** first, then focus the switch in the world by clicking it or moving keyboard focus to it. Leave it focused until the runner passes both manual traps.

### Observable checks

- Hovering or focusing the switch hides the `::before` spikes of both manual traps, and the focus outline remains visible.
- Spikes and the ground under them are whole multiples of the 40px spike sprite wide.
- The animated spike is fully below the walking surface when the runner crosses it.
- The runner reaches the portal without losing all health.

Edit only the CSS; the fixed HTML is registered as `01-11-spikes` in Examples.

## Mission: retract both spikes with an interactive state

The runner moves on its own. The HTML is fixed: a focusable switch comes before two spike traps and the portal. The starter CSS does not change either spike, so an untouched run fails.

<iframe src="/gem-runner/en-US/selectors/01-05-interactive-pseudo-classes/embed/?speed=1&amp;delay=1800&amp;version=initial" title="Starter run: watch the runner collide with both spike traps" width="520" height="250" loading="lazy"></iframe>

Edit CSS, then run again. Move the pointer over the switch, click it, or focus it with **Tab** while the runner passes. The game accepts pointer and keyboard focus while this level is running.

### Success criteria

- Both spikes disappear while the switch is hovered or focused.
- The switch keeps a clearly visible focus outline for keyboard users.
- The runner passes both traps and reaches the portal without taking damage.
- The CSS stays within the **28-point CSS budget**. HTML is read-only.

<iframe src="/gem-runner/en-US/selectors/01-05-interactive-pseudo-classes/embed/?speed=1&amp;delay=1800&amp;version=solution" title="Solution run: the switch retracts both hazards before the runner reaches them" width="520" height="250" loading="lazy"></iframe>

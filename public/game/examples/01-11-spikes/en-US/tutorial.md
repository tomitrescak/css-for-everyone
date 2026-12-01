# Manual and automatic spikes

This example combines pseudo-class interaction and CSS animation timing. Its HTML is fixed; inspect the starter and solution CSS.

---

## Manual control uses a user state

The first two traps are ground blocks with the `.spikes` class: `<div class="block ground spikes">`. The spikes are drawn by the block's `::before` pseudo-element, which matches the block's width. The block is 80px wide, two whole 40px sprite tiles, so no partial tooth is drawn. The preceding button is a sibling of both trap blocks. Hovering, focusing, or pressing it matches a pseudo-class rule that hides their `::before` spikes; the ground remains in place and stops being dangerous. Focus is the persistent keyboard-friendly state, while `:active` is temporary.

```css
.switch:hover ~ .spikes:not(.automatic)::before,
.switch:focus ~ .spikes:not(.automatic)::before,
.switch:active ~ .spikes:not(.automatic)::before {
  display: none;
}
```

Preview description: when the switch is hovered or focused, both manual spikes disappear (and stop hurting) and the runner can stay on the ground. When focus and hover leave, the spikes return.

<div class="qa question">

If the pointer moves away after a click, which state can keep the manual spikes lowered?

</div>

<div class="qa answer fragment fade-down">

`:focus` can remain on the button. `:active` ends when activation ends, and `:hover` ends when the pointer leaves.

</div>

---

## Animation changes the automatic spike over time

The automatic block sets `data-spikes="animate"`. The game stylesheet then runs a keyframe animation on its `::before` spikes: `translateY(100%)` moves them down by their own height and clips them as they sink into the ground, and `translateY(0)` brings them back up. The runner can cross once the spikes are fully lowered, because the game only counts the visible part of the spikes as dangerous. The game pauses CSS animations before a run and resets their timeline, then plays them at runner speed.

```css
@keyframes spikes-cycle {
  0%, 25%, 75%, 100% { transform: translateY(0); }
  35%, 65% { transform: translateY(100%); }
}

.automatic::before {
  animation: spikes-cycle 3s ease-in-out infinite;
}
```

Preview description: with no delay, the spike rises and lowers repeatedly. Even after disarming the manual spikes, the runner arrives while the automatic spike is raised, so the starter timing is unsafe.

<div class="qa question">

What does `animation-delay` change: the animation duration or when its first cycle begins?

</div>

<div class="qa answer fragment fade-down">

It shifts the start of the animation timeline. The cycle duration remains three seconds.

</div>

---

## Tune timing for the crossing

The runner reaches the automatic spike a few seconds after starting at 1× speed. The solution uses a negative delay to start the animation partway through its cycle, so the spike is below the walking surface when the runner arrives.

```css
.automatic::before {
  animation-delay: -2.6s;
}
```

Preview description: the spike keeps cycling throughout the run. The runner crosses during the lowered part of the cycle.

<div class="qa question">

Why should the animation timeline reset on every identical run?

</div>

<div class="qa answer fragment fade-down">

A reset gives the same code the same starting phase, so the spike timing is predictable instead of depending on earlier previews.

</div>

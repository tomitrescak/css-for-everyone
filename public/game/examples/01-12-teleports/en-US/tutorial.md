# Teleports match by background color

A teleport is a game-specific block. The runner touches a `.teleport.start` and reappears on the `.teleport.end` that has the same `background-color`. Ordinary browser CSS has no teleporting; the game reads your computed colors.

---

## Every endpoint needs a color

Both the start and the end must set a background color. A transparent endpoint cannot be paired.

```html
<div class="block ground teleport start m" style="background-color: #f08a24"></div>
<div class="block ground teleport end m" style="background-color: #f08a24"></div>
```

Preview description: two blocks share the same orange fill. The start shows a glowing arch and the end shows a flat landing pad drawn on top of the colored block.

<div class="qa question">

What happens if only the end has a background color?

</div>

<div class="qa answer fragment fade-down">

The start has no color to match, so the runner cannot use the pair.

</div>

---

## Different colors make different pairs

This route has a orange pair and a blue pair. The orange start only leads to the orange end, and the blue start only leads to the blue end. The pair is chosen by the computed color, so any valid CSS color works as long as both blocks compute to the same value.

Preview description: the runner touches the orange start, lands on the orange end after the first chasm, then repeats with the blue pair.

<div class="qa question">

Why must each color belong to exactly one end?

</div>

<div class="qa answer fragment fade-down">

If two ends share a color, the game cannot tell which one the start should use, so the teleport does nothing.

</div>

---

## The end is a landing platform

The end also needs the `ground` class and a solid top border so the runner can stand on it. Color identifies the pair, but color alone should not carry meaning, so each endpoint also has an `aria-label` that names its role and pair.

Avoid pure red for ground endpoints: the runner stops on red ground, so this route uses orange and blue.

## The mission

Repair the **flat bridge**, collect the gem, and reach the portal.

The runner moves automatically. A nonzero solid top border supports it.

---

## Inspect the scene

The tilted panel is decoration, not a platform. It has no colliding border.

The flat bridge underneath starts without an active solid border.

---

## What this run checks

This run checks **border repair**, not 3D CSS.

The planned following 3D quiz checks `perspective` and `rotateY()`; it is not yet available.

---

## Watch the starter

Look for the tilted decoration and the separate flat bridge below it. Watch where the runner falls.

<iframe src="/gem-runner/en-US/depth-interaction-and-motion/11-01-depth-detective/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Depth Detective starter route" width="520" height="250" loading="lazy"></iframe>

---

## Try it

Repair the bridge's border, then press Play.

**Success:** the runner crosses the flat bridge, collects the gem, and reaches the portal.

Removing the declaration that disables the border is also a valid repair: the shared ground style then supplies the solid border.

---

## Code rules

HTML is read-only. Only `.bridge` is allowed as a selector. The allowed declarations are:

- `border-style: none`
- `border-style: solid`

You may also remove the disabling rule entirely. At-rules and CSS escapes are rejected. CSS budget: **3**.

---

## Hints

- Find the declaration that disables the bridge border. {.fragment .fade-up data-fragment-index="0"}
- The shared ground style already supplies a border width and color. {.fragment .fade-up data-fragment-index="1"}
- Change the style, or remove the disabling declaration. {.fragment .fade-up data-fragment-index="2"}

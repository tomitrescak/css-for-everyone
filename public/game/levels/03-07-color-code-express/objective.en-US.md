## Mission

Change the teleport start's background color to match the destination **with the gem above it**. Collect the gem and reach the portal.

The runner moves automatically. A red ground platform stops the runner.

---

## How this teleport works

These platforms have no `data-color` tokens. The game pairs the start with **exactly one** end whose non-transparent computed `background-color` matches. The destination must be ground with a solid top.

The picture or gradient on a block does not determine that match.

---

## Rules and budget

HTML is read-only. The CSS budget is **3 points**: a selector costs 2 and a declaration costs 1. Going over reduces the budget score, but does not stop a run.

The properties `transform`, `scale`, and `zoom` are not allowed; they can reshape or resize elements. `@import` is also blocked. Change the color instead.

---

## Try the starter

Press Play, observe what happens, then try changing the CSS before opening the hints.

---

## Hint 1

Look at the two destination blocks in the read-only HTML. Which one carries the gem?

---

## Hint 2

Compare that destination's `background-color` with the start rule in CSS. The start's visible gradient can hide its underlying color.

---

## Hint 3

Change the value of the start's `background-color` to the gem destination's color. Leave the destinations and route in place.

---

## Check

The runner should teleport to the gem platform, collect the gem, and continue to the portal. A portal win alone does not prove that the gem was collected.

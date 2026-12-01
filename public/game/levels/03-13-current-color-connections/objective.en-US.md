## Mission

Make the teleport connections reuse their own colors. Collect the gem and reach the portal.

The runner moves automatically; you edit CSS, not the character.

---

## Teleport rule

The start pairs with **exactly one** end having the same non-transparent computed `background-color`. The destination needs solid ground. The gem destination already has a solid top border.

These endpoints have no `data-color` tokens. Their parent wrappers supply their `color`: the start and gem destination are teal; the other destinations are navy and purple.

---

## One shared selector

`.block.teleport` matches an element with **both** classes: `block` and `teleport`. With no space between them, it does not mean a teleport inside a separate block.

All four endpoints match this rule. Each has its own computed `color` inherited from its wrapper.

---

## Rules and budget

HTML is read-only. The only allowed selector is `.block.teleport`. The permitted `background-color` values are `transparent`, `currentColor`, and `CurrentColor`.

Both `currentColor` and `CurrentColor` are valid CSS and permitted here.

CSS budget: **3 points**. A selector costs 2 and a declaration costs 1. Going over reduces the budget score. At-rules, CSS escapes, and nested rules are not allowed.

---

## Try the starter

With the starter CSS, the runner does not teleport and falls into the first gap.

Press **Play** to watch, then try changing the shared CSS rule before opening the hints.

---

## Hint 1

All endpoints match the same selector, but their inherited `color` values are not all the same.

---

## Hint 2

The game compares backgrounds. A transparent background cannot pair.

---

## Hint 3

Use the keyword that makes each endpoint's background follow **its own** `color`.

---

## Check the route

The runner should teleport to the gem destination, collect the gem, and reach the portal. A portal win alone does not prove that the gem was collected.

Watch the intended route:

<iframe src="/gem-runner/en-US/css-foundations/03-13-current-color-connections/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Completed currentColor connection route" width="520" height="250" loading="lazy"></iframe>

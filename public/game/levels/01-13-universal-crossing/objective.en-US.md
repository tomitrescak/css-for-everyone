# Universal Crossing

The runner moves automatically. Give all three bridges solid gold top borders, collect the gem, and reach the portal.

The floating striped panel is `<aside class="decoy">` in the HTML. It should also gain a gold top border: it is an element too, even though it is not part of the route.

---

## Watch the starter

The starter styles `div` elements. Watch the runner cross the first bridge and fall at the next.

<iframe src="/gem-runner/en-US/selectors/01-13-universal-crossing/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter crossing: the runner falls after the first bridge" width="520" height="250" loading="lazy"></iframe>

---

## How the route works

In this game, a solid top border supports the runner. The three bridges descend in two small steps; the runner drops onto each lower surface. The floating panel is above the route, not a landing.

This is a game rule, not ordinary browser behavior.

---

## What you can edit

Open **HTML** to inspect the different tags and classes. The HTML is read-only. In **CSS**, change the selector and keep the supplied declaration exactly as written, including the spaces in its value; do not insert comments into the value. The property name may use uppercase or lowercase.

Allowed selectors: `div`, `section`, `article`, `.bridge-one`, `.bridge-two`, `.bridge-three`, and `*`.

The only allowed property and value are `border-top: 3px solid #ffe27a`.

---

## Keep the rule simple

Do not use instructions beginning with `@` or rules inside other rules. Write characters directly, not as backslash escapes: for example, `\2a` is an encoded `*` and is not allowed.

The CSS budget is **3**. Each selector costs 2; each declaration costs 1. Commas group selectors, but each selector in the group still counts. Going over budget lowers the score; it does not necessarily prevent a win.

---

## Check everything

Run the level, collect the gem, and reach the portal. Also check that all three bridges **and** the floating panel have a solid gold top border.

The score does not independently check the panel or which selector you used. Inspect both the panel and your CSS.

The bridges and panel are not protected: when your selector matches them, the supplied declaration gives them solid gold top borders.

Some fixed game elements are protected by other styles. `*` still matches them, even when those styles keep their borders unchanged.

---

## Hints

Try first, then reveal one hint at a time.

<p class="fragment" data-fragment-index="0">1. The bridges have different tags and different classes.</p>
<p class="fragment" data-fragment-index="1">2. A comma-separated group counts each selector separately.</p>
<p class="fragment" data-fragment-index="2">3. Which selector matches every element, including the floating panel?</p>

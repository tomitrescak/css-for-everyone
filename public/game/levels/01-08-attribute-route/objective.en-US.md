# Attribute Route

The runner moves automatically. Give both purple bridge blocks solid gold top borders, leave the scenery unchanged, and reach the portal.

Edit CSS only; the HTML is read-only. Keep the existing declaration and change its selector. The world fixes the bridges' top-border width and color at 3px and gold; your selector must give both a solid style. The striped panels above the route are visual decoys, not walkable route blocks: leave them striped and dark.

---

## How the route works

In Gem Runner, a solid top border supports the runner. Without it, the runner falls. That support is a game rule, not a browser CSS behavior.

The starter selector matches no route block. Run it and watch the first bridge.

---

## Your constraints

Use an attribute selector. Class, ID, element, universal and pseudo selectors are restricted. Do not change `display`, `order`, `position`, `width`, `height`, `visibility` or `opacity`; those layout and visibility properties are locked out so this challenge stays about matching. The outer `main.level` is only a layout wrapper, not a walkable block; its border width is fixed at zero.

The CSS budget is **3**: one selector (2) and one declaration (1). The configured HTML budget is **57**; HTML is read-only and does not count toward your editable score.

---

## Check the whole result

Success is more than reaching the portal. Verify that both bridges have gold solid 3px top borders, the scenery keeps its dark border, and both striped decoys remain unchanged. A selector that also matches a decoy or the scenery is not the intended exact-value match, even if the runner reaches the portal. The score does not check this matching requirement; inspect the result yourself.

---

## Hints

Try first, then reveal one hint at a time.

<p class="fragment" data-fragment-index="0">1. Compare the selector's attribute value with the read-only HTML.</p>
<p class="fragment" data-fragment-index="1">2. The route blocks share one exact attribute value.</p>
<p class="fragment" data-fragment-index="2">3. The other route values contain extra text or use different capitalization.</p>
<p class="fragment" data-fragment-index="3">4. Change only the selector's value; keep the declaration and check scenery and decoys too.</p>
<p class="fragment" data-fragment-index="4">5. One exact-value selector and the existing declaration cost 3 CSS points.</p>

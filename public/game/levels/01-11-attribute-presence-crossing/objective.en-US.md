# Attribute Presence Crossing

The runner moves automatically. Give all three route bridges solid gold top borders, collect the gem, and reach the portal. Leave the striped panel above the route dashed and unchanged.

---

## Watch the starter

The starter matches the middle bridge, but not the first. Watch the runner fall at the first bridge.

<iframe src="/gem-runner/en-US/advanced-selectors/01-11-attribute-presence-crossing/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: runner falls at the first bridge" width="520" height="250" loading="lazy"></iframe>

---

## The route rule

In Gem Runner, a solid top border supports the runner. Without one, the runner falls. This support is a game rule, not browser CSS behavior.

The three purple bridges have `data-route` attributes. The striped panel has none and is not part of the route.

---

## Your constraints

Open the **HTML** tab to inspect the attributes; it is read-only. Switch to **CSS**, change the selector, and keep the supplied declaration.

Allowed selectors: `[data-route]`, `[data-route=""]`, `[data-route="east"]`, and `[data-route="west"]`. The only allowed property and value are `border-top: 3px solid #ffe27a`.

Do not use CSS instructions beginning with `@` (such as `@media`), backslash-encoded characters, or rules inside other rules.

The whole-source CSS budget is **3**: one selector costs 2 and one declaration costs 1. The HTML budget is **48**; read-only HTML is not scored.

---

## Check the result

Run the level and collect the gem. Also check that all three bridges have solid gold top borders and the striped panel stays dashed.

The score does not independently check the panel or which selector you used. Inspect both the result and your CSS.

---

## Hints

Try first, then reveal one hint at a time.

<p class="fragment" data-fragment-index="0">1. Is the first bridge's attribute absent, or present with an empty value?</p>
<p class="fragment" data-fragment-index="1">2. The bridge values differ, but each bridge has the same attribute name.</p>
<p class="fragment" data-fragment-index="2">3. The striped panel has no <code>data-route</code> attribute.</p>
<p class="fragment" data-fragment-index="3">4. An attribute selector can ask whether an attribute exists without specifying a value.</p>
<p class="fragment" data-fragment-index="4">5. Keep the declaration. One selector and one declaration fit the budget; check every bridge and the panel.</p>

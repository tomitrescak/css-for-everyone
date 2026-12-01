# Attribute Prefix Route

The runner moves automatically. Give both lower bridges solid gold tops, collect the gem, and reach the portal. Leave the striped upper platform dashed.

---

## How the route works

In Gem Runner, a solid top border supports the runner. This is a game rule, not browser CSS behavior.

If the striped platform becomes solid, the runner takes it above the gem. A portal win without the gem is not the whole mission.

---

## Watch the starter

The first bridge is supported; the second is not. Watch where the runner falls.

<iframe src="/gem-runner/en-US/advanced-selectors/01-15-attribute-prefix-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: runner falls at the second bridge" width="520" height="250" loading="lazy"></iframe>

---

## Your edit

Inspect the read-only **HTML**. In **CSS**, change the selector and keep:

```css
border-top: 3px solid #ffe27a;
```

Match both bridge values, but not the striped platform's value.

---

## Allowed selectors

```css
[data-route]
[data-route="sun-east"]
[data-route="sun-west"]
[data-route="shade"]
[data-route^="sun-"]
[data-route^="sun"]
```

Only the supplied declaration is allowed. At-rules, escapes, and nested rules are not allowed.

---

## Budget and check

The CSS budget is **3**: one selector costs 2, one declaration costs 1. The HTML budget is **42**; read-only HTML is not scored.

Check both bridges, the striped platform, and the gem. The score does not directly inspect the platform's border.

---

## Hints

Try first, then reveal one hint at a time.

<p class="fragment" data-fragment-index="0">1. Compare the beginnings of the two bridge values.</p>
<p class="fragment" data-fragment-index="1">2. The striped platform has the attribute too, but a different beginning.</p>
<p class="fragment" data-fragment-index="2">3. Presence asks whether an attribute exists; exact matching asks for the whole value.</p>
<p class="fragment" data-fragment-index="3">4. Use <code>^=</code> to ask whether a value starts with the quoted text.</p>
<p class="fragment" data-fragment-index="4">5. One selector and the existing declaration fit the budget.</p>

# Attribute Substring Route

The runner moves automatically. Hide both spike strips, keep the middle ground intact, collect the gem, and reach the portal.

---

## How the route works

Touching a spike ends the run. In this game, `display: none` removes a spike's collision box.

The middle ground has a `data-route` attribute too. Hiding it leaves a gap too wide to cross. These are game rules, not browser CSS rules.

---

## Watch the starter

The first spike is hidden. Watch what happens at the second.

<iframe src="/gem-runner/en-US/advanced-selectors/01-19-attribute-substring-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: the runner reaches the second spike" width="520" height="250" loading="lazy"></iframe>

---

## Your edit

Inspect the read-only HTML. Change the CSS selector to match both spikes, but not the middle ground.

Keep the only allowed declaration exactly:

```css
display: none;
```

---

## Allowed selectors

Choose from these exact selectors:

```css
[data-route]
[data-route="east-trap-open"]
[data-route="middle-stone"]
[data-route^="east-"]
[data-route$="-open"]
[data-route*="-trap-"]
[data-route*="trap"]
```

---

## Limits and checks

HTML is read-only. Every selector in a group must be on the allowed list; the exact selector for the second spike is not allowed. Other selectors, properties or values, at-rules, CSS escapes, and nested rules are not allowed.

The CSS budget is **3**: one selector costs 2, one declaration costs 1. A group of two allowed selectors with one declaration costs 5. The configured HTML budget is **77**, but read-only HTML is not scored.

---

## Watch the repaired route

Both spikes are hidden; the middle ground remains. Watch the runner collect the gem and reach the portal.

<iframe src="/gem-runner/en-US/advanced-selectors/01-19-attribute-substring-route/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Repaired route: runner crosses the middle ground and collects the gem" width="520" height="250" loading="lazy"></iframe>

---

## Check your work

Check that both spikes are gone and the middle ground stays visible and solid. Then run and collect the gem.

A portal win alone does not establish which selector you used. Check that your one selector uses `*=` to match both spike values.

---

## Hints

Try first, then reveal one hint at a time.

<p class="fragment" data-fragment-index="0">1. Compare both spike values from beginning to end.</p>
<p class="fragment" data-fragment-index="1">2. The middle ground has the attribute too; presence is too broad.</p>
<p class="fragment" data-fragment-index="2">3. The shared text is inside both values, not at either end.</p>
<p class="fragment" data-fragment-index="3">4. Use <code>*=</code> and keep the supplied declaration.</p>
<p class="fragment" data-fragment-index="4">5. Check the ground and gem as well as the portal.</p>

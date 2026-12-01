## Collect the gem and reach the portal

Press **Play** before making any changes. Watch where the runner leaves the upper walkway and what happens when they reach the two purple panels below.

Your job: collect **1 / 1 gems**, reach the portal, and stay within **19 CSS points**. The gem sits between **Drop here** and the first lower platform.

**HTML is read-only.** Open the locked HTML tab to inspect the tags, IDs, and classes. Make your changes in **CSS**. Try it on your own, or advance for a hint.

---

## First try: use the tag

In **CSS**, add this rule at the end. Leave the starter rules in place.

```css
div {
  border: 3px solid #251d4b;
}
```

This gives both lower panels a border. Before you press **Play**, look at **Drop here**. Did it change too?

---

## A finish without the gem

`div` also matches the upper panel. Its new border turns it into a bridge, so the runner goes **over** the gem and drops too late to collect it.

You can still finish. Check the result: **0 / 1 gems**. The border is right for the lower panels, but the selector is too broad.

**Delete the `div` rule you added** before trying the next fix.

---

## Second try: name one panel

In **HTML**, find `id="landing-left"` on the first lower panel. Don't change it. In **CSS**, use `#` to select that exact ID:

```css
#landing-left {
  border: 3px solid #251d4b;
}
```

Press **Play**. The runner can land on the first panel now. Which panel still needs a border?

---

## Name the other panel too

Keep the first ID rule and add a second one for `landing-right`:

```css
#landing-right {
  border: 3px solid #251d4b;
}
```

Press **Play**. The runner drops early, collects the gem, climbs the short step, and reaches the portal.

Check the CSS budget: **22 / 19**. It works, but you wrote the same declaration twice.

---

## Final try: use their shared class

Both lower panels have `landing` in their `class` attribute. The drop panel does not. The second landing sits 20 px higher because it has `level-1`.

Remove both ID rules. Find the existing `.landing` rule and add `border` inside its braces:

```css
.landing {
  width: 100px;
  height: 20px;
  background: #6652a5;
  border: 3px solid #251d4b;
}
```

One selector matches both panels. You only have to write the declaration once.

---

## Check your run

<iframe src="/gem-runner/en-US/selectors/01-02-simple-selectors/embed/?speed=1&amp;delay=1500&amp;version=solution" title="Solution run: the runner drops early, collects the gem, and reaches the portal" width="520" height="250" loading="lazy"></iframe>

Press **Play** on your own level. Look for the early drop, the gem pickup, and the step up to the portal. The shared-class repair gets **1 / 1 gems** at **17 / 19 CSS points**.

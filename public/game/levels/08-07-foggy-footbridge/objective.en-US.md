## Mission

Collect the gem and reach the portal. The runner moves automatically.

A blurred decorative image covers two neighboring platforms. In this game, the image and its filter change appearance, **not runner physics**. A solid top border supports the runner.

---

## Inspect

Try the starter. Then click each platform beneath the image and open **Inspector**. Enable **Show default values** to compare their computed border properties.

You can also turn on **Options → Display options → Highlight solid borders**.

---

## Code rules

HTML is read-only. In CSS, only `.bridge` and this exact declaration are allowed:

```css
border-top: 3px solid #251d4b;
```

The CSS budget is **3 points**. Other selectors, declarations, at-rules and CSS escapes are rejected for completion. The decorative blur is fixed.

---

## Hints

- Compare the solid neighbor's top border with the bridge's. {.fragment .fade-up data-fragment-index="0"}
- Add the permitted declaration inside `.bridge`. {.fragment .fade-up data-fragment-index="1"}
- Run again: cross the bridge, collect the gem and reach the portal. {.fragment .fade-up data-fragment-index="2"}

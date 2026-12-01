## Three crossings

Collect all three gems and reach the portal. Press **Play** to try the unfinished route.

<iframe src="/gem-runner/en-US/selectors/01-04-css-combinators/embed/?speed=1&amp;delay=1500&amp;version=initial" title="Starter route: the runner falls at the first hole" width="520" height="250" loading="lazy"></iframe>

---

## Jump and collect

The runner moves automatically. A solid **brown** block launches a jump; purple ground is walkable but does not launch one.

Gems sit above solid checkpoint ground. Extra jumps from brown landings can skip them.

---

## Your mission

Make each launch brown while keeping the landings purple. Use `>`, `+`, and `~`, one relationship per selector.

- HTML is read-only: 183 fixed HTML points. CSS is editable: aim for **7 points** (2 per selector, 1 per declaration).
- Finish within 20 seconds for full time credit.

---

## Keep the holes open

The `.spacer` elements mark the holes; `.xl` sets their width. Don't select either class or set `border` or `border-top`: the ground already has solid borders.

---

## Selector limits

Classes and combinations are allowed. Don't use:

- IDs like `#start`, or `*`, which selects everything.
- `[class]` (an attribute test), `:hover` (pointer over), or `::before` (generated content).
- A tag by itself, like `div`. Combine it with another selector instead.

---

## Inspect the relationships

The first launch is directly inside its section; its landing is nested. The second launch is immediately after its label. In the third section, another element sits between the label and launch.

<div class="qa question">

Which relationship can reach a later sibling when another element intervenes?

</div>

<div class="qa answer fragment fade-down">

The subsequent-sibling combinator, `~`, provided both elements share a parent.

</div>

---

## Try, then improve

Set the selected blocks' `background-color` to `#8b5a2b`. Run and watch each landing. If a gem is missed, check whether a landing also became brown.

Aim for **3/3 gems** and **7/7 CSS points**. Three selectors sharing one declaration fit the budget.

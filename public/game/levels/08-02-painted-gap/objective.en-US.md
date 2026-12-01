## Mission

Collect the gem and reach the portal. The runner moves automatically.

Try the route and make an independent attempt before opening the hints.

---

## Code rules

HTML is read-only. In CSS, use only `.bridge` and `border-top: 3px solid #251d4b`. Filters are not editable in this run.

The CSS budget is **3 points**: 2 for the selector and 1 for the declaration.

---

## Watch the starter

Watch the runner fall through the pictured area. In this game, the picture does not create support; the container needs a collidable top border. A filter on the picture does not create support either.

<iframe src="/gem-runner/en-US/images-and-effects/08-02-painted-gap/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Unfinished Painted Gap route" width="520" height="250" loading="lazy"></iframe>

---

## Hints

- **What:** The start has a 3px solid top border; the pictured `.bridge` starts with no top border. {.fragment .fade-up data-fragment-index="0"}
- **Where:** Edit the empty `.bridge` rule in CSS. The picture fills its container but does not support the runner. {.fragment .fade-up data-fragment-index="1"}
- **Verify:** Run again. The runner should cross, collect the gem, and reach the portal. {.fragment .fade-up data-fragment-index="2"}

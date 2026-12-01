## Mission

Collect the gem and reach the portal. The runner moves automatically.

Try independently before opening the hints.

---

## Watch the starter

Watch the faded hazard and its separate **DANGER** warning.

<iframe src="/gem-runner/en-US/images-and-effects/08-04-invisible-is-not-gone/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Unfinished Invisible Is Not Gone route" width="520" height="250" loading="lazy"></iframe>

---

## Compare the bounds

Open **Options → Display options → Highlight tiles**.

Compare the faded hazard with its full outline. In this game, the hazard's bounds, not its visible pixels, determine contact.

---

## Move the bridge

The level is a bottom-aligned flex row, and `.bridge` is a child.

Its bottom margin creates space beneath it. Reducing that margin lowers the solid bridge toward the gem platform and beneath the hazard.

---

## Code rules

HTML is read-only. In CSS, use only `.bridge` and these exact declarations:

- `margin-bottom: 60px`
- `margin-bottom: 0px`
- `margin-bottom: 0`

The CSS budget is **3 points**: 2 for the selector and 1 for the declaration.

---

## Hints

- **Where:** Find the `.bridge` rule. {.fragment .fade-up data-fragment-index="0"}
- **Compare:** Compare the bridge's height with the outlined hazard and gem platform. {.fragment .fade-up data-fragment-index="1"}
- **Try:** Change the bridge's allowed margin value to lower it. {.fragment .fade-up data-fragment-index="2"}
- **Verify:** Run again; pass beneath the hazard, collect the gem, and reach the portal. {.fragment .fade-up data-fragment-index="3"}

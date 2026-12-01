## Mission

Fit the picture to its carrier, collect the gem, and reach the portal.

The runner moves automatically. Only solid borders support the runner; the picture itself is not a collider.

---

## Code rules

HTML is read-only. In CSS, use only `.photo`, `height: auto`, and `max-width: 100%`.

The CSS budget is **4 points**: 2 for the selector and 1 for each declaration.

---

## Watch the starter

The large picture crowds the landing away from the solid carrier. Watch the runner fall into the gap.

<iframe src="/gem-runner/en-US/text-images-and-backgrounds/07-03-gallery-squeeze/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Gallery Squeeze starter route" width="520" height="250" loading="lazy"></iframe>

---

## Hint 1

Find the `.photo` rule. The picture's parent, `.gallery`, is its 100px-wide containing block and solid carrier.

---

## Hint 2

The picture requests 300px. Limit its width to the width of its carrier.

---

## Final hint

Add `max-width: 100%` to `.photo`. Keep its height proportional, then run again.

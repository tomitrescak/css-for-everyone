## Mission

Shorten the picture so the runner can cross its solid frame, collect the gem, and reach the portal.

Press **Play**. The runner moves automatically; you edit the world, not the runner.

---

## The route

The picture sits inside a solid frame. The frame grows to fit it.

The runner can step up at most 20px onto a solid top. Watch where the starter stops.

---

## Your task

Lower the picture's height while preserving its proportions. The cyan marker shows the reference frame-top height, not a required target.

Try a fix before opening the hints.

---

## Rules and budget

HTML is read-only. Edit `.photo` in CSS.

Allowed heights: `80px`, `40px`, `30px`, and `20px`. Other selectors, properties, values, at-rules, escapes, and `!important` are not accepted.

CSS budget: **3** points.

---

## Hint 1

Look at the `height` declaration in `.photo`. The picture is content inside the frame; it is not itself a platform.

---

## Hint 2

A shorter picture makes the auto-height frame shorter. A 40px picture still makes the step too high.

---

## Hint 3

Try `height: 30px`, then press **Play**. The picture's width is already fixed to `auto` by the level scaffolding.

---

## Check

With 30px, the frame top should reach the cyan reference marker. Check that the runner crosses, collects the gem, and reaches the portal.

A 20px height is also valid; its frame top sits below the marker.

---

## Reference run

Watch the runner step onto the shorter frame and continue to the gem.

<iframe src="/gem-runner/en-US/text-images-and-backgrounds/07-02-picture-frame-lift/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Picture-Frame Lift reference run" width="520" height="250" loading="lazy"></iframe>

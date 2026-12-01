## Mission

Reduce the landing cell's horizontal padding, collect the gem, and reach the portal.

The runner moves on its own. Solid borders support it; a wide unsupported gap causes a fall. The header outlines are decoration, not supporting borders.

---

## Code rules

HTML is read-only. In CSS, use only the `.route-cell` selector and one of the exact padding values on the next slide.

The CSS budget is **3 points**: 2 for the selector and 1 for the declaration.

---

## Allowed values

After `padding:`, use exactly one of:

`0 80px` · `0` · `0px` · `0 0` · `0 0px`

`0px 0px` · `0 8px` · `0 16px` · `0 40px`

Other spellings, even equivalent CSS, are not allowed here. Do not use `!important`, variables, at-rules, or escapes.

---

## Watch the starter

Look at the space beside the landing platform. The runner falls before reaching the gem.

<iframe src="/gem-runner/en-US/content-and-typography/06-04-timetable-trestle/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Timetable Trestle starter route" width="520" height="250" loading="lazy"></iframe>

---

## Apply the idea

Find the `td` containing the landing platform in the read-only HTML. Adjust its padding in CSS and press **Play**.

Try a change before opening the hints.

---

## Hint 1

Find `.route-cell` in the CSS editor. It selects the cell containing the gem landing.

---

## Hint 2

In `padding: 0 80px`, the second value sets the space on both the left and right.

Compare that space with the gaps beside the landing platform.

---

## Hint 3

Try zero or one of the smaller allowed horizontal values. Run again to check **both** gaps.

---

## Check the route

This preview uses zero padding. Watch the runner collect the gem and reach the portal.

<iframe src="/gem-runner/en-US/content-and-typography/06-04-timetable-trestle/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Timetable Trestle completed route" width="520" height="250" loading="lazy"></iframe>

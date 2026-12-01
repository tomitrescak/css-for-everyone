# Mission

Attach **Art Day** to the poster's top-right corner. Match the references at **360 × 500** and **640 × 500**.

The supplied offsets are 16px from the poster's top and right padding-box edges. Keep the title and badge readable.

---

## Check the design

The poster fills the available width up to 480px. Its top space fits the supplied badge, including a two-line label.

**Check design** compares pixels and the CSS budget. A picture cannot prove which `position` values created it: also inspect the CSS and check that the badge stays attached when the poster width changes.

---

## Editing rules

HTML is read-only. Edit only `.poster` and `.badge`, using `position: static`, `position: relative`, or `position: absolute`. At-rules, nested rules and CSS escapes are rejected.

The CSS budget is **6**: 2 points per selector and 1 per declaration. The widths, offsets and reserved space are supplied.

---

## Hint 1

The badge needs an anchor. Which supplied element surrounds it?

---

## Hint 2

Give that parent a positioning value that keeps its place in normal flow.

---

## Hint 3

Give the badge a positioning value that removes its normal-flow space and uses the supplied `top` and `right` offsets.

> The reserved area fits a two-line badge at the supplied text size. Check longer labels or enlarged text separately; they may need more space or normal flow.
{.warning}

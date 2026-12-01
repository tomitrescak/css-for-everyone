# Festival Schedule Selectors

Recreate the **Reference** in CSS; the HTML is read-only. Try it before opening the hints.

- Body rows 1 and 3: `#ede5fa`; rows 2 and 4: `#e0f3ef`.
- Change the supplied `thead` background to `#a08fc7`. Style the header separately; it is not part of the `tbody` stripes.
- Only rows whose entire `data-audience` value is `family`: text `#64236e` and bold.
- Add `★ ` before and ` ✦` after the heading with generated content.
- Keep the other starter styles and the supplied default table layout.

---

## Check your work

Compare **Live preview** and **Reference**, then choose **Check design**. Inspect your selectors and the decoys yourself: the score compares changed pixels, not CSS syntax or all unchanged areas. A rounded 100% does not prove the requirements.

CSS budget: **34** for the whole source. A selector costs 2 and a declaration 1. HTML is read-only: its whole-source count is **113**, and it is not scored.

---

## Hint 1: look in the body

Find the four `tr` elements inside `tbody`. The header row is in a separate `thead`; update the supplied header color independently.

---

## Hint 2: count siblings

Count the body rows starting at 1. Use the child-position selectors for odd and even rows, scoped to `tbody`.

---

## Hint 3: compare whole values

Compare `family`, `adult`, and `family evening`. An exact-value attribute selector should exclude both decoys.

---

## Hint 4: start and end

Use the heading's `::before` and `::after` pseudo-elements with quoted `content`. Include the spaces next to the symbols.

---

## Hint 5: verify and simplify

Check all four rows, the header, the heading and both decoys. Can one rule serve both exact family rows? Keep the layout scaffold and avoid extra rules.

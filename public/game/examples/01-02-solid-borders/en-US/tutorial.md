## Solid borders use rendered boxes

The physics loop reads each bordered element's bounding box from the browser. An element with `border-style: none` is non-solid and the runner falls through it.

---

## Border styles control motion

Solid borders enable collision. Dotted ground borders slow the runner down, dashed ground borders speed him up, and a red ground tile stops him.

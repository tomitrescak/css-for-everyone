## Mission

Repair the list bridge, leave the matching outside decoy unsupported, collect both gems, and reach the portal.

The runner moves automatically. A solid top border supports it; list markers are decoration, not platforms. Brown ground launches a jump toward the next bordered landing.

---

## Code rules

HTML is read-only. In CSS, use only `.bridge` or `.lanterns > .bridge`.

The exact allowed declarations are `border-top: 0;` and `border-top: 3px solid;`.

The CSS budget is **3 points**: 2 per selector and 1 per declaration. At-rules, escapes, variables, and `!important` are not allowed.

---

## Your turn

Inspect the HTML and try the repair before opening the hints. Run to check the bridge, the jump, and both gems.

---

## Hint 1

Compare the parents of the bridge and the matching decoy.

---

## Hint 2

The child combinator `>` selects an immediate child.

---

## Hint 3

Replace the broad rule's selector and use the allowed solid-border declaration.

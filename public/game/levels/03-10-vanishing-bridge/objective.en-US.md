# Vanishing Bridge

The runner moves automatically. Restore the hidden bridge, collect its gem, and reach the portal.

The bridge sits in a fixed 220px route slot that stays in place. The bridge already has a solid top border: Gem Runner uses it for support when the bridge has a rendered box. With no bridge box, the runner falls.

---

## Rules and budget

HTML is read-only. Edit CSS only: the permitted declarations are `display: none`, `display: block`, and `display: inline-block`. The last two also allow `!important`.

The Rules panel lists the exact accepted spellings. Other properties and display values are rejected, as are CSS **at-rules** (rules beginning with `@`) and **escapes** (backslash-coded characters).

---

## Fixed styling

The route slot is held open by fixed styling. A separate fixed, low-specificity rule hides the bridge even if you clear the editor; the editable class rule can override it. The Tutorial explains how that selector works.

---

## Score and hints

The CSS budget is **3 points**: one selector costs 2, one declaration costs 1. Going over budget lowers the score. The fixed HTML has a configured budget of 45 but is not scored because it is read-only. The time target is 12 seconds.

1. Find the bridge's class in the fixed HTML and its rule in the CSS editor.
2. Change the editable rule's value using the box-generating values in the Tutorial.
3. Keep the route and ground styling unchanged.

# Festival Action Buttons

Match the default-state references at **360 × 500** and **640 × 500**.

Give all three controls 12px padding and a 2px solid `#264653` border. Give the disabled button a `#8999a3` background using `:disabled`.

---

## Check the controls

In Live preview, use Tab to reach **See events** and **Save event**. Each needs a visible outline. The disabled button should be skipped.

Hover the enabled controls and hold Space on the focused button. The fixture does not save an event; preview navigation is suppressed.

---

## Editing rules

HTML and its supplied styling are read-only. CSS may use only `.control` and `.control:disabled`, and the `padding`, `border` and `background-color` properties. At-rules, nested rules and CSS escapes are rejected.

The CSS budget is **7**: each selector costs 2 and each declaration costs 1. Check design compares default-state pixels and the budget. It cannot verify keyboard behavior or the disabled attribute: perform the manual checks too.

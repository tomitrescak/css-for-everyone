# Mission

Give both event cards a **12px** radius and both action buttons a **6px** radius. Match the references at **360 × 500** and **640 × 500**.

Keep the supplied sizes, text, and native keyboard focus indicators.

---

## Check

Compare both reference sizes. In Live preview, use **Tab** to reach each button at each size. Check that text is readable and the focus indicator is visible and unclipped.

**Check design** compares default-state pixels and the CSS budget. It does not assess keyboard focus or certify accessibility.

---

## Rules and hints

HTML is read-only. Edit CSS only: selectors `.card` and `.action`; property `border-radius`. At-rules and CSS escapes are rejected.

The CSS budget is **6** points: 2 per selector and 1 per declaration.

- One value rounds all four corners.
- Both cards share one class; both buttons share another.
- Optional: try four values to change one corner, then restore the required reference before scoring.

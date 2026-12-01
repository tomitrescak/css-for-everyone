# Mission

Give both cards `box-shadow: 0 4px 8px #00000033`.

Give the festival heading `text-shadow: 0 1px 2px #624b9870`.

For both links, add `outline: 3px solid #24213d` and `outline-offset: 3px` on `:focus-visible`. Keep text readable and layout unchanged.

---

## Inspect

Compare the **360 × 500** and **640 × 500** default-state references.

Open Live preview. Use **Tab** to reach each link; check that each ring contrasts with the card, is not clipped, and does not move nearby content. Do this at both sizes.

**Check design** compares default-state pixels and the CSS budget. It does **not** assess focus: manually check both links. A static score cannot certify accessibility.

---

## Rules and budget

HTML is read-only. Edit CSS only. Allowed selectors: `.card`, `.spotlight`, `.event-link:focus-visible`.

Allowed properties: `box-shadow`, `text-shadow`, `outline`, `outline-width`, `outline-style`, `outline-color`, `outline-offset`. At-rules and CSS escapes are rejected.

The CSS budget is **10** points: 2 per selector and 1 per declaration. Equivalent color notation and split outline properties are allowed, although a longer solution can exceed the budget.

---

## Hints

- **Where:** `.card` matches both cards; `.spotlight` matches the heading.
- **What:** A box shadow paints around a box; a text shadow paints behind letters.
- **Focus:** Put the outline and offset on `.event-link:focus-visible`, not the card.
- **Verify:** Compare both reference sizes, then Tab to each link.
- **Simplify:** Reuse the three rules; outline shorthand costs fewer declarations.

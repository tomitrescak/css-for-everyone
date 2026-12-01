# Objective

Apply the supplied palette to the page and cards, then change `--accent` on `.festival-page` so the heading, card rule, and status panel share the festival accent.

| Part | Property | Value |
|---|---|---|
| Page | `background-color` | `#FFF8E8` |
| Page | `color` | `#24213D` |
| Cards | `background-color` | `#24213D` |
| Cards | `color` | `#FFF8E8` |
| Festival accent | `--accent` on `.festival-page` | `#9C174D` |

Watch the heading, card accent rule, and status panel update together when you set the one inherited accent token. All three use `var(--accent, #5A365F)`.

**Acceptance:** The page matches the reference; text is readable on each actual background; and “Registration open — Tickets are available at the welcome desk.” communicates the status without color. Inspect the CSS source and confirm that one inherited `--accent` value feeds all three accent details.

The preview score checks appearance and the budget checks CSS complexity. Neither checks that you used a custom property. Replacing the three `var()` uses with direct color values can imitate the screenshot, but does not demonstrate this lesson. Source inspection is required to verify variable reuse.

## Check the actual text/background pairs

The supplied colors are opaque, and the contrast values below use the actual background behind each text:

- `#24213D` on page background `#FFF8E8`: **14.59:1**
- `#FFF8E8` on card background `#24213D`: **14.59:1**
- `#9C174D` on page background `#FFF8E8`: **7.51:1**
- `#FFF8E8` on status background `#9C174D`: **7.51:1**
- Fallback `#5A365F` with `#FFF8E8`, in either text/background order: **9.33:1**

All target text pairings exceed the 4.5:1 WCAG AA minimum for normal text. The starter uses a different, still-readable green palette: `#18351D` on `#D7F2C2` is **11.09:1**, `#F3FFE8` on `#1C5A33` is **7.92:1**, and its green `#365C3E` accent is **6.30:1** against the starter page background and **7.36:1** for pale status text. The starter is deliberately visually wrong, not an instruction to keep those colors.

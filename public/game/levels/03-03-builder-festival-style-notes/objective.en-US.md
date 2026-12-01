# Festival Style Notes

The HTML is fixed. Edit the CSS to meet these requirements; the written criteria below define success.

## Try it before the hints

Make an independent attempt. Both notice cards must have the exact warm fill `#fff1d2`.

At the 360 × 400 preview size, the festival title and intro, both event titles, descriptions and times, and the footer must all remain fully visible and readable. Keep every named text item's wording, color, and size unchanged from the starter. This is a visual check; no WCAG contrast calculation is required.

The CSS source also needs a closed, useful comment that explains why the notices share a visual style. **Manually verify the exact fill, every named text item, the useful comment, and the CSS source. The visual score does not enforce these requirements or prove that text is readable or that the comment is present.**

---

## Check your work

Compare **Live preview** with **Reference**, then choose **Check design**. Manually confirm the card fill is exactly `#fff1d2`; inspect the CSS source for a closed, useful explanatory comment; and check that all named text is fully visible, easy to read, and unchanged in wording, color, and size from the starter. A high rounded score can miss small visual differences; it does not enforce the exact fill, text, comment, or source requirements.

HTML is read-only. Its measured whole-source budget is **89** and is not scored. The whole CSS source budget is **42**; the starter uses **39**. Stay within 42 even if the rounded score looks perfect.

---

## Hint 1: find the shared style

Look near the end of the CSS. A note begins before the rule for the shared `notice-card` class.

---

## Hint 2: read the delimiters

CSS comments begin with `/*` and end with `*/`. Until the closing delimiter appears, the browser ignores the comment's contents.

---

## Hint 3: restore the rule

Close the unfinished comment before the shared card rule so the existing `background-color` declaration can apply to both notices.

---

## Hint 4: leave a helpful note

Add a short, closed CSS comment that explains how the warm shared fill helps the two notices work as a visual group. Then inspect the preview text and the source.

# Festival Notice Board

Recreate the **Reference** by editing CSS. The HTML is read-only. Try it yourself before opening the hints on the following slides.

- Make both paragraphs' text `#234c60`.
- Give both event cards a `#e4d7f4` background.
- Give only the featured event a `4px solid #6b2b72` border.
- Leave the heading and both unclassed notices otherwise as they started.
- Both cards also have the `featured` class, but only Outdoor concert has the `featured-event` ID. The festival guide and visitor note are separate unclassed `div` elements, not cards.

---

## Check your work

Use a type selector for paragraphs, a shared class for the cards, and the unique ID for the featured event. Keep the starter padding.

Compare **Reference** and **Live preview**, then choose **Check design**. Inspect your CSS and the unchanged neighbors yourself: the visual score cannot prove which selectors you used and checks only pixels in the changed area. Even a rounded 100% or “Blueprint mastered!” does not prove every requirement.

---

## Hint 1: where to look

Open the HTML tab and read the tags, class names, and ID. Compare the four `div` elements.

---

## Hint 2: shared class

Both event cards share a class. The two notices are also `div` elements, but do they have that class?

---

## Hint 3: unique ID

Both cards have `featured` as a class. The featured event alone has an ID. Use `#` followed by that ID for its border.

---

## Hint 4: verify decoys

Check the heading, the two unclassed notices, and the first card: none should acquire the featured border. Neither notice should get the card background or paragraph text color.

---

## Hint 5: simplify

Can one paragraph rule and one shared card rule replace repeated rules? Keep the featured border separate. The whole CSS budget is **15**: each selector costs 2 and each declaration costs 1. HTML is read-only; its whole-source budget is **44** and it is not scored.

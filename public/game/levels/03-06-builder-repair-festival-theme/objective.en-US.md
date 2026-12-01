# Repair the Festival Theme

HTML is fixed. Recreate the reference by styling the featured event title coral while keeping the regular event title purple. Leave the event descriptions, times, introduction, and footer dark and readable.

## Try it before the hints

Compare the starter with the reference. Predict which matching heading rule wins before you edit. Then make the featured title coral without changing the other title or the inherited body text color.

At 360 × 420, both cards, their titles, descriptions, times, the introduction, and footer must remain fully visible. Keep all wording, text sizes, backgrounds, borders, spacing, and HTML unchanged.

The intended repair removes the unnecessary `!important` from the shared heading rule, then resolves the equal-specificity tie through source order. Do not add `!important` elsewhere. Inspect the CSS source: the reference score can verify colors but cannot prove that importance was removed or that the cascade was resolved as intended.

## Check your work

Compare Live preview with Reference, then choose **Check design**. Confirm that the featured title is `#b64b38`, the regular title is `#5f3b79`, and event text inherits `#30243b` from the page. Manually verify that no `!important` remains and that the HTML is unchanged.

HTML is read-only. The measured HTML source budget is 78 and is not scored. The whole CSS source budget is 43; the starter and reference solution both use 43. The budget and rounded visual score do not check for unnecessary importance.

## Hint 1: inspect the matching rules

Compare the two heading rules that match the featured title. The shared event rule also matches the regular title.

## Hint 2: compare importance

One matching declaration is marked `!important`. Importance is considered before specificity and source order, so the shared color wins in the starter.

## Hint 3: remove the shortcut

Remove the unnecessary importance marker. Now compare the selectors' specificity; if they tie, source order decides.

## Hint 4: verify the page

Keep the shared purple for the regular title. Check that the featured title is coral and the body text still inherits its page color.

## CSS comments

Some times you want to leave comments to explain your work, and help future maintainers. For this, you can use notes in CSS. The browser ignores its contents instead of applying them as CSS. 

```css
/* A note for the next editor */
```

`/*` opens it; `*/` closes it. A comment can span multiple lines.

CSS comments do not nest. A `/*` inside an open comment does not start another comment; the first `*/` closes all previous comments.



---
## Example

```css
/* outer /* inner */ .notice { color: teal; }
```

Here, the first `*/` ends the comment, so the `.notice` rule will apply  its CSS declaration.

---

## Combining comments and rules

```css [1-4]
/* Frame the notice */
.notice {
  border: 3px solid purple;
}
```

If the rule is **after** the closing `*/`, its border applies.

---
<!-- .slide: data-auto-animate -->
## Disabling rules and declarations

You can use comments to disable whole rules if you do not need them for now, but maybe in the future.

```css
/* .notice is diabled
.notice {
  border: 3px solid purple;
}
*/
/* .notice1 is enabled */
.notice1 {
  /* border: 3px solid purple; */
  border: 1px solid red;
}
```
Here, the `.notice` rule is disabled and `.notice1` rule enabled

---
## Disabling rules and declarations

Or, you can use comments to disable parts of rules

```css
.notice {
  /* border: 3px solid purple; */
  border: 1px solid red;
}
```

So. the `.notice` rule will apply `red` border.
---

## Rendered notice

Consider the following HTML and CSS:

```html
<div class="notice">Library hours</div>
```

```bash
/* .notice { border: 3px solid purple; } */
.notice { 
  /* border: 3px solid green; */ border: solid: blue;
}
```

> What will be the color of the notice border?
{.qa question}

> It will be blue as purple and green borders are disabled.
{.qa answer .fg-fade-down-0}

<div 
class="rendered-result fg-fade-up-0"

><style>/* Frame the notice */
.notice { border: 3px solid blue; }</style><div class="notice">Library hours</div></div>



---

## If the comment closer is missing

```html
<div class="notice">Library hours</div>
```

```css
/* Frame the notice
.notice {
  border: 3px solid purple;
}
```

> Does the notice get the purple border from this stylesheet?
{.qa .question}

> No. With no closing `*/`, the comment consumes the rest of the stylesheet, including the rule.
{.qa answer .fg-fade-down-0}
<div class=".fg-fade-up-0 rendered-result">
<style>/* Frame the notice
.notice { border: 3px solid purple; }</style><div class="notice">Library hours</div></div>
---

## Check your understanding

```bash
/* .rule1 {} /* .rule2{} */ .rule3{} */ .rule4 {} */
```

> Where does a comment end if another `/*` appears inside it? Which of the rules are enabled?
{.qa .question}

> At the first `*/`. CSS comments do not nest. So, only `rule3` and `rule4` are enabled
{.qa .answer .fragment .fade-down data-fragment-index="0"}

>  Can you spot an error in the example above? 
{.qa question fg-fade-down-1}

>  The last `*/ is out of the comment, which is an illegal syntax. Check below this example with highlighting`
{.qa answer fg-fade-down-2}

```css { .fg-fade-up-2 }
/* .rule1 {} /* .rule2 {} */ .rule3 {} */ .rule4 {} */
```
---

## Apply it in the cave

Find the unfinished comment in the CSS editor. Close it before the existing bridge rule, then run.

The striped `.cave-barrier` has a fixed dashed border, which is passable; a solid side border would stop the runner. The bridge's border width is fixed at 3px, but its style needs the CSS rule. HTML is read-only. The 3-point CSS budget covers the existing `.bridge` selector (2 points) and its one `border` declaration (1 point).

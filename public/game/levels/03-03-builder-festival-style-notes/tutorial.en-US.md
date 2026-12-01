# CSS comments for style notes

CSS comments are notes for people reading a stylesheet. The browser ignores the comment text; it does not display as page content or apply as a style.

```css
/* A note can explain the purpose of a rule. */
.sample-card {
  border: 2px solid #80619a;
}
```

<style>
.comment-demo-card { padding: 10px; border: 2px solid #80619a; background: #f2ecf8; color: #30243b; font: 16px Arial, sans-serif; }
</style>

<div class="comment-demo-card">A visible card; its CSS note stays out of the page.</div>

---

## A comment has two delimiters

`/*` starts a comment, and `*/` ends it. The comment may take one line or several lines.

```css [1|2|3]
/* Group the related styles */
.sample-card {
  border: 2px solid #80619a;
}
```

The comment does not need its own line. A browser treats everything between the opening and closing delimiters as a comment.

<style>
.inline-note-demo { padding: 10px; color: #30243b; background: #e8f3f1; font: 16px Arial, sans-serif; border-left: 4px solid #408276; }
</style>

<div class="inline-note-demo">This note is in the source, not on the card.</div>

---

## A comment can disable CSS text

If a declaration is inside a closed comment, that declaration is ignored too. The other declarations still work.

```css [1|2-4]
.sample-card {
  /* background-color: #e8f3f1; */
  border: 2px solid #408276;
}
```

<style>
.disabled-fill-demo { padding: 10px; color: #30243b; border: 2px solid #408276; font: 16px Arial, sans-serif; }
</style>

<div class="disabled-fill-demo">The border applies; the commented-out fill does not.</div>

---

## An unfinished comment hides what follows

Without a closing `*/`, a comment continues through the end of that stylesheet. A rule after the opening delimiter is then ignored.

```css
/* Pause this sample rule
.sample-card {
  background-color: #e8f3f1;
}
```

> In the preview, should the sample card have the pale green fill?
{ .qa question }

<style>
.unfinished-comment-demo { padding: 10px; color: #30243b; border: 2px solid #80619a; font: 16px Arial, sans-serif; }
</style>

<div class="unfinished-comment-demo">Sample notice card.</div>

> **No.** The comment never closes, so the browser ignores the rule along with the note.
{ .qa .answer .fragment .fade-down }

---

## Restore a rule, keep the note

Put `*/` where the note should end. The CSS rule after it is then available to the browser. A useful comment says why a choice was made, rather than merely repeating the property name.

```css [1|2|3-5]
/* Shared visual treatment for the two sample notices. */
.sample-card {
  background-color: #e8f3f1;
}
```

<style>
.closed-comment-demo { padding: 10px; color: #30243b; background-color: #e8f3f1; border: 2px solid #408276; font: 16px Arial, sans-serif; }
</style>

<div class="closed-comment-demo">The note is ignored; the rule styles the sample.</div>

---

## Predict the notice fill

In the festival starter, there is no earlier fill declaration on `.notice-card`. Its only fill rule is `background-color: #fff1d2`, currently hidden inside the unfinished comment. Once the comment is closed, that rule gives each card the exact fill `#fff1d2` (`rgb(255, 241, 210)`). No earlier `background` shorthand competes with it, and this rule does not change the text styling.

> What should the fixed cards look like, and what should stay unchanged?
{ .qa question }

> **Both card backgrounds are `#fff1d2` (`rgb(255, 241, 210)`).** The text remains visible with the same wording, colors, and sizes because the restored declaration changes only the card fill.
{ .qa .answer .fragment .fade-down }

---

## Apply the idea

In the builder, inspect the shared card rule and the unfinished comment before making changes. Restore the existing style, then leave a closed note that explains why one shared style is useful.

> What two things should you check after editing?
{ .qa question }

> Compare the notice backgrounds and confirm every named text item is fully visible, easy to read, and unchanged in wording, color, and size from the starter. Then inspect the CSS source to confirm the explanatory comment is closed and meaningful.
{ .qa .answer .fragment .fade-down }

The rounded score cannot verify the comment or prove that all text is readable. Check both yourself.

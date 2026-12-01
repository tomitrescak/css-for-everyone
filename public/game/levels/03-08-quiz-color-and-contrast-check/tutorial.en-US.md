## Color words and numbers

CSS can name a color with a familiar word, a six-digit hex value, or `rgb()` numbers. For example, `navy`, `#000080`, and `rgb(0, 0, 128)` all describe the same navy color.

```css
.named { background-color: navy; }
.hex   { background-color: #000080; }
.rgb   { background-color: rgb(0, 0, 128); }
```

In `rgb()`, the numbers give red, green, and blue amounts. The notation does not decide where a color is used: the CSS property does.

---

## Text and box fill

`color` sets the text color. `background-color` sets the color behind an element's content.

```css
.poster {
  color: #30243b;
  background-color: white;
}

.poster h1 {
  color: navy;
}
```

Here, the poster is white and its heading text is navy.

---

## Help words stand out

Text is easier to read when its color stands out from the background behind it. White words on a bright yellow label do not stand out well. A dark text color can improve the label while leaving its yellow background unchanged.

```css
.ticket-label {
  color: #30243b;
  background-color: yellow;
}
```

This is a simple visual comparison, not a numeric contrast test or a claim that a color pair meets an accessibility standard.

---

## A see-through color

In `rgba()`, the last number is alpha. It runs from `0` (fully see-through) to `1` (opaque). Values between them blend with the color behind the element.

```css
.poster {
  background-color: white;
}

.shade {
  background-color: rgba(0, 0, 0, 0.5);
}
```

The `.shade` background is half-see-through black. Over the white poster, it looks medium gray. Change the alpha to `1` and it becomes opaque black; change it to `0` and the white poster shows through.

---

## Do not use color by itself

If a color indicates a status, include visible words that say what the status means. Then the message is still clear to someone who cannot distinguish the colors.

```html
<p class="available">Tickets available</p>
<p class="sold-out">Sold out</p>
```

In the quiz, start each question from the Garden Concert poster unless the prompt says otherwise.

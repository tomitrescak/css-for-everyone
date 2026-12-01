## Mission {style="font-size:30px"}

Extend the ferry to the cyan landing mark, collect the gem, and reach the portal.
{style="font-size:30px"}

Press Play: the runner moves on its own. Solid borders support the runner; a long unsupported gap causes a fall.
{style="font-size:30px"}

---

## Code rules {style="font-size:30px"}

HTML is read-only. In CSS, only these selectors are allowed:
{style="font-size:30px"}

`.ferry` and `#ferry`
{style="font-size:30px"}

The CSS budget is **6 points**: 2 per selector and 1 per declaration.
{style="font-size:30px"}

---

## Allowed dimensions {style="font-size:30px"}

The only allowed dimension declarations are:
{style="font-size:30px"}

- `width: 100px` {style="font-size:30px"}
- `height: 14px` {style="font-size:30px"}
- `padding: 0 45px` {style="font-size:30px"}

---

## Allowed sizing {style="font-size:30px"}

The only allowed sizing declarations are:
{style="font-size:30px"}

- `box-sizing: border-box` {style="font-size:30px"}
- `box-sizing: content-box` {style="font-size:30px"}

Other values, `!important`, escapes, nested rules, and at-rules are rejected.
{style="font-size:30px"}

---

## The fixed route {style="font-size:30px"}

The ferry sits in a **fixed slot**; the cyan line marks its far edge at the gem landing.
{style="font-size:30px"}

The short platform before the ferry is a reference. Keep it unchanged.
{style="font-size:30px"}

---

## Watch the starter {style="font-size:30px"}

Watch the ferry's right border and the runner's fall.
{style="font-size:30px"}

<iframe src="/gem-runner/en-US/boxes-and-decorations/04-06-border-box-ferry/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Border-Box Ferry starter route" width="520" height="250" loading="lazy"></iframe>

---

## Your first attempt {style="font-size:30px"}

Run the real starter with **Play**. Then try a change yourself before moving on to the hints.
{style="font-size:30px"}

The ferry's declared width does not need to change.
{style="font-size:30px"}

---

## Hint 1: where to look {style="font-size:30px"}

Inspect the `.ferry` rule in the CSS editor. The fixed slot and landing do not move.
{style="font-size:30px"}

---

## Hint 2: what differs {style="font-size:30px"}

The ferry declares a 100px width, 45px padding on each side, and a 3px border on each side.
{style="font-size:30px"}

Under `border-box`, the outer width is 100px. The landing mark is 196px from the ferry's left edge.
{style="font-size:30px"}

---

## Hint 3: what to try {style="font-size:30px"}

Keep the dimensions and change `box-sizing` to `content-box`. The padding and border are added outside the 100px content width.
{style="font-size:30px"}

---

## Verify and simplify {style="font-size:30px"}

The ferry's right border should reach the mark, while the reference stays 100px wide. Run again and check the gem and portal.
{style="font-size:30px"}

The fixed scaffold already supplies the dimensions, so an allowed selector with just the needed sizing declaration also works.
{style="font-size:30px"}

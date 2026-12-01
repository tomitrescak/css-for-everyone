## Mission

Move the bridge to the right side of its slot, collect the gem, and reach the portal.

The runner moves automatically. Solid borders support it. The fixed support covers the slot's left half; the bridge must cover its right half.

---

## Code rules and budget

HTML is read-only. In CSS, use only `.bridge` and one of these exact declarations:

`float: left` · `float: right` · `float: none`

The CSS budget is **3 points**: 2 for the selector and 1 for the declaration. HTML is fixed and is not scored.

Do not use other selectors, properties, values, at-rules, escapes, or `!important`.

---

## Watch the starter

The bridge overlaps the fixed support. Watch where the runner loses support.

<iframe src="/gem-runner/en-US/content-and-typography/06-10-float-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Float Route starter preview" width="520" height="250" loading="lazy"></iframe>

---

## Apply the idea

The bridge is a `div` inside a fixed-width slot. Its solid border moves with its box.

<div class="qa question">Which half of the slot needs the bridge?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The right half. Change the bridge's float direction and run.</div>

---

## Hint 1

The bridge and fixed support start on the same side of the slot.

---

## Hint 2

Compare the unsupported half of the slot with the direction names in the allowed values.

---

## Hint 3

Try the float value that moves the bridge to the slot's right edge. Then run again.

---

## Check the route

The solution preview shows the solid borders meeting, the gem being collected, and the runner reaching the portal.

<iframe src="/gem-runner/en-US/content-and-typography/06-10-float-route/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Float Route completed preview" width="520" height="250" loading="lazy"></iframe>

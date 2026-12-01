## Mission

Make the festival lantern the only landing that matches the teal teleport start. Collect its gem and reach the portal.

The runner moves automatically.

---

## Teleport rule

A start needs **exactly one** end with the same non-transparent computed `background-color`. Its destination must be ground with a solid top.

Two matching ends mean no teleport. A background image does not change the computed background color.

---

## Read the supplied list

The HTML has a direct landing item and a spare landing inside a nested list. Both have the `landing` class. Another landing is outside the list.

The list and its labels stay intact; positioning is supplied scaffolding.

---

## Rules and budget

HTML is read-only. Choose from these exact selectors:

```css
.lanterns .landing
.lanterns > .landing
.lanterns > li.landing
```

The only allowed declaration is `background-color: #008080`. The CSS budget is **3 points**: one selector and one declaration.

---

## Try it

Run the starter. Find the parent of each landing in the HTML, then choose the relationship that excludes the nested spare.

Restrictions are checked for completion. Going over budget reduces the score.

---

## Watch the route

Observe the runner teleport to the gem landing and continue to the portal.

<iframe src="/gem-runner/en-US/content-and-typography/06-01-list-lanterns/embed/?speed=1&amp;delay=2500&amp;version=solution" title="List Lanterns solution route" width="520" height="250" loading="lazy"></iframe>

---

## Check

The nested spare and the outside lantern should remain unmatched. Check that the runner teleports, collects **1/1 gem**, and reaches the portal.

<div class="qa question">Does a matching class alone tell you whether an item is a direct child?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Check the HTML parent relationship as well.</div>

## Mission

The runner moves on its own. Make every gap in five rows safe, collect **5 / 5 gems**, reach the portal, and keep both lives.

The starter CSS adds a solid border to every `.block`, including some striped barriers. HTML is read-only; edit CSS to
make the required gaps safe without activating a barrier.

---

## Route rules

- An unbordered colored panel is a gap; a solid border supports the runner.
- Every required gap panel is **150px wide**, too wide for the runner to clear without a border. Selecting only some gaps leaves a pit.
- Striped barriers collide only after a solid border is added. They are fixed overlays or hollow slots; several have the `block` class. A broad class selector or a position pattern that is too wide can activate them.
- Collect all five gems and touch the portal. Do not select any barrier.

---

## CSS rules and budget

- The CSS budget is **11 points**: each selector costs 2, each declaration costs 1. Five selectors in one comma-separated rule and one shared declaration use all 11 points.
- Class, ID, attribute, universal, single-element, `:not()`, `:has()`, and type-position pseudo-classes (`:first-of-type`,
  `:last-of-type`, `:nth-of-type()`, `:nth-last-of-type()`, and `:only-of-type`) are forbidden.
- Use this lesson's child-position and language selectors; the forbidden alternatives can select decoys or bypass the
  intended child-position patterns.

---

## Position and language reminders

- Element positions start at **1**. `:nth-child()` counts every element child of the same parent, including a barrier or a different tag.
- `:lang(fr)` can match a child that inherits French and one explicitly marked `fr-CA`. An explicit English language on a child interrupts French inheritance.

---

## Starter route

Watch the runner stop at the first unbordered gap, before collecting a gem.

<iframe src="/gem-runner/en-US/advanced-selectors/01-06-position-and-language/embed/?speed=1&amp;delay=1200&amp;version=initial" title="Starter route preview: the first unbordered gap prevents the runner from reaching any gems" width="520" height="210" loading="lazy"></iframe>

---

## Inspect rows 1–3

Open the HTML tab and inspect each parent and its children. The fixed route already contains the ground panels, gaps, gems, and barriers.

<div class="fragment" data-fragment-index="0">**Row 1:** Find the first `b` child in the `header`. Its next `b` has the first gem.</div>

<div class="fragment" data-fragment-index="1">**Row 2:** In the `footer`, count `i` children from the beginning. The wide gap with the second gem is at the end.</div>

<div class="fragment" data-fragment-index="2">**Row 3:** Count every child in the `section`: a differently tagged decoy is child 3, the gem gap is child 4, and barriers follow at child 5 and child 6.</div>

---

## Inspect rows 4–5

<div class="fragment" data-fragment-index="0">**Row 4:** The `aside` has four wide gap `s` panels at odd child positions. A `b` decoy is child 2; the final `s` barrier is child 8.</div>

<div class="fragment" data-fragment-index="1">**Row 5:** The `nav` declares French. Two wide gaps use French (one inherited, one `fr-CA`), a barrier between them switches to English, and one more French gap follows.</div>

Finish with **5 / 5 gems**, the portal reached, no barrier collision, and CSS within **11 / 11 points**. A correct-looking selector that also makes a barrier solid is not a safe solution.

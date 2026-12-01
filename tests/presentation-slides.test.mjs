import assert from "node:assert/strict";
import test from "node:test";
import {
  joinPresentationSlides,
  splitPresentationSlides,
  toCampaignLevel,
  toEditableLevel,
} from "../app/presentation-slides.ts";

test("editing a slide preserves leading and trailing whitespace", () => {
  const slides = splitPresentationSlides("# First\n\n---\n\n# Second\n");
  const edited = "\n  New text \n" + slides[0] + "  \n";
  slides[0] = edited;
  const updated = splitPresentationSlides(joinPresentationSlides(slides));
  assert.equal(updated[0], edited);
  assert.equal(updated[1], "\n# Second\n");
});

test("repeated edits do not add separator whitespace or split fenced code", () => {
  const original = "\n# First\n\n```markdown\n---\n```\n\n---\n\n# Second \n";
  let source = original;
  for (let edit = 0; edit < 5; edit++) {
    const slides = splitPresentationSlides(source);
    assert.equal(slides.length, 2);
    source = joinPresentationSlides(slides);
  }
  assert.equal(source, original);
});

test("an inserted empty slide retains whitespace when typing begins", () => {
  const slides = ["# First", "", "# Last"];
  slides[1] = "\n  ";
  assert.deepEqual(splitPresentationSlides(joinPresentationSlides(slides)), slides);
});

test("editable decks keep slide boundaries when Markdown is incomplete", () => {
  const level = toEditableLevel({
    levelId: "01-01-test",
    objectiveHtml: "# Objective",
    tutorialHtml: "# First\n---\n# Second\n---\n# Third",
  });
  const second = level.presentations.tutorial[1];
  level.presentations.tutorial[0] = "# First\n\n---\n\n```html\n<div>";
  assert.equal(level.presentations.tutorial.length, 3);
  assert.equal(level.presentations.tutorial[1], second);
  assert.equal(level.presentations.tutorial[2], "# Third");
  assert.deepEqual(level.presentations.objective, ["# Objective"]);
  assert.equal("tutorialHtml" in level, false);
});

test("serialization uses edited, inserted, reordered, and deleted state slides", () => {
  const level = toEditableLevel({
    levelId: "01-01-test",
    objectiveHtml: "# Objective\n---\n# Keep",
    tutorialHtml: "# First\n---\n# Delete\n---\n# Last",
  });
  level.presentations.objective[0] = "  Edited objective \n";
  level.presentations.tutorial.splice(1, 1, "# Inserted");
  const [last] = level.presentations.tutorial.splice(2, 1);
  level.presentations.tutorial.unshift(last);
  const saved = toCampaignLevel(level);
  assert.equal(saved.tutorialHtml, "# Last\n---\n# First\n---\n# Inserted");
  assert.equal(saved.objectiveHtml, "  Edited objective \n\n---\n# Keep");
  assert.equal(saved.levelId, level.levelId);
  assert.equal("presentations" in saved, false);
  assert.equal(level.presentations.tutorial.length, 3);
});

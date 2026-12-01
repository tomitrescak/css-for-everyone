import assert from "node:assert/strict";
import test from "node:test";
import { parse, stringify } from "yaml";
import { hasQuizExampleSource, resolveQuizExample, showQuizExamplePreview } from "../app/quiz-example.ts";

test("question and explanation examples inherit missing or whitespace-only sources", () => {
  const original = { html: "<p>Original</p>", css: "p { color: red }" };
  const question = resolveQuizExample(original, { html: " \n ", css: " p { color: blue } " });
  assert.deepEqual(question, { html: original.html, css: " p { color: blue } " });
  assert.deepEqual(resolveQuizExample(question, { css: "", html: "<p>Answer</p>" }), { html: "<p>Answer</p>", css: question.css });
  assert.deepEqual(resolveQuizExample(undefined, { css: "body {}" }), { html: "", css: "body {}" });
  assert.equal(hasQuizExampleSource({ html: " \n ", css: "" }), false);
  assert.equal(hasQuizExampleSource({ css: " p {} " }), true);
  assert.equal(hasQuizExampleSource(undefined), false);
});

test("preview visibility respects the flag and answer state", () => {
  assert.equal(showQuizExamplePreview({ renderPreview: "yes" }, false), true);
  assert.equal(showQuizExamplePreview({ renderPreview: "no" }, true), false);
  assert.equal(showQuizExamplePreview({ renderPreview: "answer" }, false), false);
  assert.equal(showQuizExamplePreview({ renderPreview: "answer" }, true), true);
  assert.equal(showQuizExamplePreview({}, false), true);
  assert.equal(showQuizExamplePreview(undefined, false), true);
});

test("original sources are always rendered, while selected overrides obey the preview flag", () => {
  const example = { html: "<p>Changed</p>", css: "p { color: blue }", renderPreview: "no" };
  assert.equal(showQuizExamplePreview(example, false, { html: false, css: false }), true);
  assert.equal(showQuizExamplePreview(example, false, { html: true, css: false }), false);
  assert.equal(showQuizExamplePreview(example, false, { html: false, css: true }), false);
  assert.equal(showQuizExamplePreview(example, true, { html: true, css: true }), false);
  assert.equal(showQuizExamplePreview({ ...example, renderPreview: "answer" }, false, { html: true, css: false }), false);
  assert.equal(showQuizExamplePreview({ ...example, renderPreview: "answer" }, true, { html: true, css: false }), true);
  assert.equal(showQuizExamplePreview({ ...example, renderPreview: "yes" }, false, { html: false, css: true }), true);
  assert.equal(showQuizExamplePreview({ html: " ", css: example.css, renderPreview: "no" }, false, { html: true, css: false }), true);
  assert.equal(showQuizExamplePreview({ html: " ", renderPreview: "no" }, false, { html: false, css: false }), false);
});

test("HTML and CSS overrides can be selected independently", () => {
  const original = { html: "<p>Original</p>", css: "p { color: red }" };
  const overrides = { html: "<p>Changed</p>", css: "p { color: blue }" };
  assert.deepEqual(resolveQuizExample(original, overrides, { html: false, css: false }), original);
  assert.deepEqual(resolveQuizExample(original, overrides, { html: true, css: false }), { html: overrides.html, css: original.css });
  assert.deepEqual(resolveQuizExample(original, overrides, { html: false, css: true }), { html: original.html, css: overrides.css });
  assert.deepEqual(resolveQuizExample(original, overrides, { html: true, css: true }), overrides);
  assert.deepEqual(resolveQuizExample(original, { html: " " }, { html: true, css: true }), original);
});

test("admin explanation preview combines selected sources with inherited question sources", () => {
  const quiz = { html: "<p>Quiz</p>", css: "p { color: red }" };
  const question = resolveQuizExample(quiz, { html: "<p>Question</p>", css: " " });
  const explanation = { html: "<p>Explanation</p>", css: "p { color: blue }" };
  assert.deepEqual(resolveQuizExample(question, explanation, { html: false, css: true }), {
    html: "<p>Question</p>", css: "p { color: blue }",
  });
  assert.deepEqual(resolveQuizExample(question, explanation, { html: true, css: false }), {
    html: "<p>Explanation</p>", css: "p { color: red }",
  });
  assert.deepEqual(resolveQuizExample(question, { html: " ", css: "" }, { html: true, css: true }), question);
});

test("question and explanation source overrides survive YAML serialization", () => {
  for (const renderPreview of ["yes", "no", "answer"]) {
    const question = {
      questionExample: { html: "<p>Question</p>", renderPreview },
      explanationExample: { css: "p { color: red }" },
    };
    assert.deepEqual(parse(stringify(question)), question);
  }
});

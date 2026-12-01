import assert from "node:assert/strict";
import test from "node:test";
import { correctQuizChoices, isCorrectQuizSelection, quizResultFeedback, removeQuizChoice } from "../app/quiz-answers.ts";

const question = { prompt: "Pick the matches", choices: ["A", "B", "C"], explanation: "" };

test("legacy single answers remain playable, including one-option questions", () => {
  assert.equal(isCorrectQuizSelection({ ...question, answer: 1 }, [1]), true);
  assert.equal(isCorrectQuizSelection({ ...question, choices: ["A"], answers: [0] }, [0]), true);
});

test("multiple answers require the exact set in any order", () => {
  const multi = { ...question, answers: [0, 2] };
  assert.equal(isCorrectQuizSelection(multi, [2, 0]), true);
  assert.equal(isCorrectQuizSelection(multi, [0]), false);
  assert.equal(isCorrectQuizSelection(multi, [0, 1, 2]), false);
  assert.equal(isCorrectQuizSelection({ ...multi, answers: [] }, []), false);
});

test("quiz results encourage practice, progress, and readiness at score thresholds", () => {
  assert.equal(quizResultFeedback(0, 5).tier, "practice");
  assert.equal(quizResultFeedback(2, 5).tier, "practice");
  assert.equal(quizResultFeedback(3, 5).tier, "progress");
  assert.equal(quizResultFeedback(3, 4).tier, "progress");
  assert.equal(quizResultFeedback(4, 5).tier, "success");
  assert.equal(quizResultFeedback(5, 5).heading, "Perfect score!");
});

test("removing an option remaps correct indexes and protects the last option", () => {
  const updated = removeQuizChoice({ ...question, answers: [0, 2] }, 0);
  assert.deepEqual(updated.choices, ["B", "C"]);
  assert.deepEqual(correctQuizChoices(updated), [1]);
  const last = removeQuizChoice(updated, 0);
  assert.deepEqual(correctQuizChoices(last), [0]);
  assert.equal(removeQuizChoice(last, 0), last);
});

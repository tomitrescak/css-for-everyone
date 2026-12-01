import type { QuizQuestion } from "./level-types";

export function correctQuizChoices(question: QuizQuestion) {
  const choices = question.answers ?? (question.answer === undefined ? [] : [question.answer]);
  return [...new Set(choices)].filter((index) =>
    Number.isInteger(index) && index >= 0 && index < question.choices.length,
  );
}

export function isCorrectQuizSelection(question: QuizQuestion, selection: number[] = []) {
  const correct = correctQuizChoices(question);
  return correct.length > 0 && selection.length === correct.length
    && correct.every((index) => selection.includes(index));
}

export function removeQuizChoice(question: QuizQuestion, index: number): QuizQuestion {
  if (question.choices.length <= 1) return question;
  return {
    ...question,
    choices: question.choices.filter((_, position) => position !== index),
    answers: correctQuizChoices(question)
      .filter((position) => position !== index)
      .map((position) => position > index ? position - 1 : position),
  };
}

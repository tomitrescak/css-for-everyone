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

export function quizResultFeedback(score: number, total: number) {
  const ratio = score / total;
  if (ratio < 0.6) return {
    heading: "Keep going!",
    message: "Every attempt is practice. Revisit the lesson and try the quiz again to build your confidence.",
    tier: "practice",
  } as const;
  if (ratio < 0.8) return {
    heading: "Nice progress!",
    message: "You've got the basics. Review the ideas you missed and try again, or continue when you're ready.",
    tier: "progress",
  } as const;
  return {
    heading: score === total ? "Perfect score!" : "Great work!",
    message: "You've shown a strong understanding. You're ready to continue your adventure!",
    tier: "success",
  } as const;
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

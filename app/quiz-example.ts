import type { LevelCodeVersion, QuizQuestionExample } from "./level-types";

export function hasQuizExampleSource(example: Partial<LevelCodeVersion> | undefined) {
  return !!(example?.html?.trim() || example?.css?.trim());
}

export function resolveQuizExample(
  original: LevelCodeVersion | undefined,
  overrides: Partial<LevelCodeVersion> | undefined,
  enabled: { html: boolean; css: boolean } = { html: true, css: true },
): LevelCodeVersion {
  return {
    html: enabled.html && overrides?.html?.trim() ? overrides.html : original?.html ?? "",
    css: enabled.css && overrides?.css?.trim() ? overrides.css : original?.css ?? "",
  };
}

export function showQuizExamplePreview(
  example: QuizQuestionExample | undefined,
  answered: boolean,
  previewSources: { html: boolean; css: boolean } = { html: true, css: true },
) {
  const showingOriginal = hasQuizExampleSource(example) &&
    !(previewSources.html && example?.html?.trim()) &&
    !(previewSources.css && example?.css?.trim());
  return showingOriginal || !example || example.renderPreview === undefined ||
    example.renderPreview === "yes" || (example.renderPreview === "answer" && answered);
}

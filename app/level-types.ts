export interface LevelCodeVersion {
  html: string;
  css: string;
}

export interface LevelOptions {
  gravity: number;
  runSpeed: number;
  maxLives: number;
  interactive: boolean;
}

export interface LevelScoring {
  parSeconds: number;
  htmlBudget: number;
  cssBudget: number;
}

export interface BuilderViewport {
  width: number;
  height: number;
}

export interface BuilderReferenceImage extends BuilderViewport {
  image: string;
  mask?: string;
}

export interface BuilderLevelSettings {
  instructions: string;
  viewports: BuilderViewport[];
  references: BuilderReferenceImage[];
}

export interface QuizQuestion {
  prompt: string;
  choices: string[];
  answer?: number;
  answers?: number[];
  explanation: string;
  questionExample?: QuizQuestionExample;
  explanationExample?: Partial<LevelCodeVersion>;
}

export interface QuizQuestionExample extends Partial<LevelCodeVersion> {
  renderPreview?: "yes" | "no" | "answer";
}

export interface QuizCodeExample {
  title: string;
  description?: string;
  html: string;
  css: string;
}

export interface QuizLevelSettings {
  instructions: string;
  css?: string;
  questions: QuizQuestion[];
  example?: QuizCodeExample;
}

export interface LevelRestrictions {
  forbiddenSelectors: string[];
  forbiddenProperties: string[];
  allowedSelectors?: string[];
  allowedProperties?: string[];
  readonlyHtml?: boolean;
  readonlyCss?: boolean;
}

export const DEFAULT_LEVEL_OPTIONS: LevelOptions = {
  gravity: 980,
  runSpeed: 180,
  maxLives: 2,
  interactive: false,
};

export const DEFAULT_LEVEL_RESTRICTIONS: LevelRestrictions = {
  forbiddenSelectors: [],
  forbiddenProperties: [],
  readonlyHtml: false,
  readonlyCss: false,
};

export function normalizeLevelOptions(options?: Partial<LevelOptions> | null): LevelOptions {
  return { ...DEFAULT_LEVEL_OPTIONS, ...options };
}

export function normalizeLevelRestrictions(restrictions?: Partial<LevelRestrictions> | null): LevelRestrictions {
  return {
    ...DEFAULT_LEVEL_RESTRICTIONS,
    ...restrictions,
    forbiddenSelectors: (restrictions?.forbiddenSelectors ?? []).map((entry) => entry.trim()).filter(Boolean),
    forbiddenProperties: (restrictions?.forbiddenProperties ?? []).map((entry) => entry.trim()).filter(Boolean),
    allowedSelectors: (restrictions?.allowedSelectors ?? []).map((entry) => entry.trim()).filter(Boolean),
    allowedProperties: (restrictions?.allowedProperties ?? []).map((entry) => entry.trim()).filter(Boolean),
    readonlyHtml: restrictions?.readonlyHtml ?? false,
    readonlyCss: restrictions?.readonlyCss ?? false,
  };
}

export interface CampaignLevelSummary {
  levelId: string;
  contentVersion?: string | number;
  worldId?: string;
  worldName?: string;
  hidden?: boolean;
  kind?: "runner" | "quiz" | "builder";
  title: string;
  shortDescription: string;
}

export function levelKindLabel(kind: CampaignLevelSummary["kind"]) {
  return kind ?? "runner";
}

export function levelTitleLabel(level: Pick<CampaignLevelSummary, "kind" | "title">) {
  return level.kind === "builder" ? level.title.replace(/^boss(?=\s*:)/i, "Builder") : level.title;
}

export function normalizeBuilderObjective(markdown: string, kind: LegacyLevelKind) {
  return kind === "boss" ? markdown.replace(/^(#{1,6}\s+)boss(?=\s*:)/im, "$1Builder") : markdown;
}

export type LegacyLevelKind = CampaignLevelSummary["kind"] | "boss";

export function normalizeLevelKind(kind: LegacyLevelKind): CampaignLevelSummary["kind"] {
  return kind === "boss" ? "builder" : kind;
}

export interface CampaignLevel extends CampaignLevelSummary {
  learningObjectives: string[];
  builder?: BuilderLevelSettings;
  quiz?: QuizLevelSettings;
  objectiveHtml: string;
  tutorialHtml: string;
  slideFormat?: "html" | "markdown";
  /** Source filenames declared by the public level.yaml definition. */
  source?: {
    solutionHtml: "index.html" | "solution.html";
    solutionCss: "index.css" | "solution.css";
    /** Present when the level has a hidden system.css. */
    systemCss?: "system.css";
  };
  /** Hidden per-level base CSS loaded before the learner's CSS; authored in system.css. */
  systemCss?: string;
  initial: LevelCodeVersion;
  solution: LevelCodeVersion;
  options: LevelOptions;
  scoring: LevelScoring;
  restrictions: LevelRestrictions;
}

export function assertLearningObjectives(value: unknown, path: string): asserts value is string[] {
  if (!Array.isArray(value) || value.length === 0 || value.some((objective) => typeof objective !== "string" || objective.trim().length === 0)) {
    throw new Error(`${path} must be a non-empty list of non-empty strings.`);
  }
}

export const LEVEL_STORAGE_KEY = "gem-runner-levels-v2";
export const LEGACY_LEVEL_STORAGE_KEY = "gem-runner-levels-v1";
export const CURRENT_LEVEL_KEY = "gem-runner-current-level";

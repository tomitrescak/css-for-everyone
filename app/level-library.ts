import { DEFAULT_CSS_BUDGET, DEFAULT_HTML_BUDGET, measureBudget } from "./game-rules";
import { LEGACY_LEVEL_STORAGE_KEY, LEVEL_STORAGE_KEY, normalizeLevelKind, normalizeLevelOptions, normalizeLevelRestrictions, type BuilderLevelSettings, type CampaignLevel, type LegacyLevelKind } from "./level-types";

const RENAMED_LEVEL_IDS: Record<string, string> = {
  "gravity-and-gaps": "01-01-gravity-and-gaps",
  "solid-borders": "01-02-solid-borders",
  "jumping-stairs": "01-03-jumping-stairs",
  "turnaround-tile": "01-04-turnaround-tile",
  "spike-hazard": "01-05-spike-hazard",
  "health-pickup": "01-06-health-pickup",
  "portal-victory": "01-07-portal-victory",
};

function migrateRenamedLevels(levels: CampaignLevel[]) {
  return levels.map((level) => {
    const { boss, kind, ...cleanLevel } = level as Omit<CampaignLevel, "kind"> & { kind?: LegacyLevelKind; boss?: BuilderLevelSettings };
    const legacyOptions = (level as CampaignLevel & { options?: CampaignLevel["options"] & { htmlBudget?: number; cssBudget?: number; spawnX?: number; spawnY?: number; worldWidth?: number } }).options ?? {};
    const options = { ...normalizeLevelOptions(legacyOptions), ...legacyOptions };
    const htmlBudget = options.htmlBudget;
    const cssBudget = options.cssBudget;
    delete options.htmlBudget;
    delete options.cssBudget;
    delete options.spawnX;
    delete options.spawnY;
    delete options.worldWidth;
    return {
      ...cleanLevel,
      kind: normalizeLevelKind(kind),
      builder: cleanLevel.builder ?? boss,
      levelId: RENAMED_LEVEL_IDS[level.levelId] ?? level.levelId,
      learningObjectives: level.learningObjectives ?? [],
      options,
      scoring: {
        parSeconds: level.scoring?.parSeconds ?? 60,
        htmlBudget: level.scoring?.htmlBudget ?? htmlBudget ?? DEFAULT_HTML_BUDGET,
        cssBudget: level.scoring?.cssBudget ?? cssBudget ?? DEFAULT_CSS_BUDGET,
      },
      restrictions: normalizeLevelRestrictions(level.restrictions),
    };
  });
}

export function readSavedLevels(): CampaignLevel[] | null {
  try {
    const saved = window.localStorage.getItem(LEVEL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as unknown;
      if (!Array.isArray(parsed)) return null;
      const migrated = migrateRenamedLevels(parsed as CampaignLevel[]);
      if (JSON.stringify(migrated) !== JSON.stringify(parsed)) {
        window.localStorage.setItem(LEVEL_STORAGE_KEY, JSON.stringify(migrated));
      }
      return migrated;
    }
    const legacy = window.localStorage.getItem(LEGACY_LEVEL_STORAGE_KEY);
    if (!legacy) return null;
    const parsed = JSON.parse(legacy) as unknown;
    if (!Array.isArray(parsed)) return null;
    const migrated = migrateRenamedLevels(parsed as CampaignLevel[]).map((level) => {
      const baseline = measureBudget(level.initial);
      return {
        ...level,
        options: {
          ...level.options,
          htmlBudget: level.scoring.htmlBudget + baseline.html.spent,
          cssBudget: level.scoring.cssBudget + baseline.css.spent,
        },
      };
    });
    window.localStorage.setItem(LEVEL_STORAGE_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return null;
  }
}

export function persistLevels(levels: CampaignLevel[]) {
  window.localStorage.setItem(LEVEL_STORAGE_KEY, JSON.stringify(levels));
}

const BLANK_LEVEL_HTML = `<main class="level">
  <div id="start" class="block ground"></div>
  <div id="portal" class="block ground"></div>
</main>`;

export function createBlankLevel(levelNumber = 1): CampaignLevel {
  const levelId = `01-${String(levelNumber).padStart(2, "0")}-new-level`;
  return {
    levelId,
    worldId: "selectors",
    kind: "runner",
    builder: { instructions: "Recreate the responsive blueprint using HTML and CSS within the budgets.", viewports: [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }], references: [] },
    title: "New CSS Challenge",
    shortDescription: "Describe the CSS concept this level teaches.",
    learningObjectives: ["Describe the observable skill this level teaches."],
    slideFormat: "markdown",
    objectiveHtml: "## Objective\n\nWrite the level objective here.",
    tutorialHtml: "## Tutorial\n\nWrite the tutorial slides here.\n\n---\n\n## Try it\n\nApply what you learned in the level.",
    initial: { html: BLANK_LEVEL_HTML, css: "" },
    solution: { html: BLANK_LEVEL_HTML, css: "" },
    options: { gravity: 980, runSpeed: 180, maxLives: 2, interactive: false },
    scoring: { parSeconds: 60, htmlBudget: 30, cssBudget: 30 },
    restrictions: { forbiddenSelectors: [], forbiddenProperties: [] },
  };
}

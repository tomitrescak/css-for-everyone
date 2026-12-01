import { parse } from "yaml";
import { LEVEL_INDEX_VERSION } from "./level-index-version";
import { isLegacyLevelWorld } from "./level-routes";
import { assertLearningObjectives, normalizeBuilderObjective, normalizeLevelKind, normalizeLevelOptions, normalizeLevelRestrictions, type CampaignLevel, type CampaignLevelSummary, type LegacyLevelKind, type LevelCodeVersion } from "./level-types";
import { normalizeSelfClosingTileShorthand } from "./expand-level-tiles";
import type { GameObjectsConfig } from "./game-engine";

export const DEFAULT_LOCALE = "en-US";
const LEVELS_BASE = "/game/levels";
const EXAMPLES_BASE = "/game/examples";
const EXAMPLES_WORLD_ID = "examples";

type ContentVersion = string | number;
type LevelIndexEntry = { id: string; name: string; shortDescription: string; kind?: LegacyLevelKind; hidden?: boolean; version?: ContentVersion };
type LevelIndexWorld = { id: string; name: string; hidden?: boolean; levels: LevelIndexEntry[] };
type LevelIndex = { version?: ContentVersion; worlds: LevelIndexWorld[] };
type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function assertIndexObject(value: unknown, path: string, allowed: string[], required: string[]): asserts value is JsonRecord {
  if (!isRecord(value)) throw new Error(`${path} must be an object.`);
  const missing = required.filter((key) => !(key in value));
  if (missing.length) throw new Error(`${path} is missing required field${missing.length === 1 ? "" : "s"}: ${missing.join(", ")}.`);
  const unknown = Object.keys(value).filter((key) => !allowed.includes(key));
  if (unknown.length) throw new Error(`${path} has unsupported field${unknown.length === 1 ? "" : "s"}: ${unknown.join(", ")}.`);
}

function assertVersion(value: unknown, path: string) {
  if (!((typeof value === "string" && value.length > 0) || (typeof value === "number" && Number.isInteger(value) && value >= 0))) {
    throw new Error(`${path} must be a non-empty string or a non-negative integer.`);
  }
}

function assertLevelIndex(value: unknown, path: string): asserts value is LevelIndex {
  assertIndexObject(value, path, ["version", "worlds"], ["worlds"]);
  if (value.version !== undefined) assertVersion(value.version, `${path}.version`);
  if (!Array.isArray(value.worlds)) throw new Error(`${path}.worlds must be an array.`);
  value.worlds.forEach((world, worldIndex) => {
    const worldPath = `${path}.worlds[${worldIndex}]`;
    assertIndexObject(world, worldPath, ["id", "name", "hidden", "levels"], ["id", "name", "levels"]);
    if (typeof world.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(world.id)) throw new Error(`${worldPath}.id must be a lowercase kebab-case world ID.`);
    if (typeof world.name !== "string" || world.name.length < 1) throw new Error(`${worldPath}.name must be a non-empty string.`);
    if (world.hidden !== undefined && typeof world.hidden !== "boolean") throw new Error(`${worldPath}.hidden must be a boolean.`);
    if (!Array.isArray(world.levels)) throw new Error(`${worldPath}.levels must be an array.`);
    world.levels.forEach((level, levelIndex) => {
      const levelPath = `${worldPath}.levels[${levelIndex}]`;
      assertIndexObject(level, levelPath, ["id", "name", "shortDescription", "kind", "hidden", "version"], ["id", "name", "shortDescription"]);
      if (typeof level.id !== "string" || !/^[0-9]{2}-[0-9]{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(level.id)) throw new Error(`${levelPath}.id must have the XX-YY-ID format.`);
      if (typeof level.name !== "string" || level.name.length < 1) throw new Error(`${levelPath}.name must be a non-empty string.`);
      if (typeof level.shortDescription !== "string" || level.shortDescription.length < 1) throw new Error(`${levelPath}.shortDescription must be a non-empty string.`);
      if (level.hidden !== undefined && typeof level.hidden !== "boolean") throw new Error(`${levelPath}.hidden must be a boolean.`);
      if (level.kind !== undefined && !["runner", "quiz", "builder", "boss"].includes(String(level.kind))) throw new Error(`${levelPath}.kind must be runner, quiz, or builder.`);
      if (level.version !== undefined) assertVersion(level.version, `${levelPath}.version`);
    });
  });
}

type LevelDefinitionYaml = {
  levelId: string;
  learningObjectives: string[];
  kind?: LegacyLevelKind;
  builder?: CampaignLevel["builder"];
  boss?: CampaignLevel["builder"];
  quiz?: CampaignLevel["quiz"];
  options?: Partial<CampaignLevel["options"]>;
  scoring: CampaignLevel["scoring"];
  restrictions?: Partial<CampaignLevel["restrictions"]>;
  source?: { solutionHtml?: "index.html" | "solution.html"; solutionCss?: "index.css" | "solution.css"; systemCss?: "system.css" };
};
async function readText(path: string, version?: ContentVersion) {
  // Level source is editable public content, so revalidate it instead of
  // keeping stale HTML/CSS/YAML in the browser for the static asset cache TTL.
  const versionedPath = version === undefined || version === ""
    ? path
    : `${path}${path.includes("?") ? "&" : "?"}v=${encodeURIComponent(String(version))}`;
  const response = await fetch(versionedPath, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Level asset failed to load (${response.status}): ${versionedPath}`);
  return response.text();
}

function sourceHtml(page: string, path: string) {
  const parsed = new DOMParser().parseFromString(normalizeSelfClosingTileShorthand(page), "text/html");
  const level = parsed.querySelector("main.level");
  if (!level) throw new Error(`The level HTML must contain <main class="level">: ${path}`);
  return level.outerHTML;
}

export type LoadedCampaign = { levels: CampaignLevelSummary[]; gameObjectsConfig: GameObjectsConfig; worlds: Array<{ id: string; name: string; hidden?: boolean }> };

export async function loadCampaign(locale = DEFAULT_LOCALE, options: { includeHidden?: boolean; directLevelId?: string; directWorldId?: string } = {}): Promise<LoadedCampaign> {
  const indexPath = `${LEVELS_BASE}/levels.${encodeURIComponent(locale)}.json`;
  const index: unknown = JSON.parse(await readText(indexPath, LEVEL_INDEX_VERSION));
  try {
    assertLevelIndex(index, indexPath);
  } catch (error) {
    throw new Error(`The level index does not match ${LEVELS_BASE}/schemas/levels-index.schema.json: ${error instanceof Error ? error.message : "invalid data"}`);
  }
  const worlds = index.worlds.map(({ id, name, hidden }) => ({ id, name, hidden }));

  const gameObjectsConfigPromise = readText("/game/gameobjects.yaml", index.version);
  const levels = index.worlds.flatMap((world) => world.levels
    .filter((level) => options.includeHidden
      || (!world.hidden && !level.hidden)
      || (level.id === options.directLevelId && (!options.directWorldId || world.id === options.directWorldId || isLegacyLevelWorld(options.directWorldId, world.id))))
    .map((level): CampaignLevelSummary => ({ levelId: level.id, title: level.name, shortDescription: level.shortDescription, kind: normalizeLevelKind(level.kind), contentVersion: level.version ?? index.version, worldId: world.id, worldName: world.name, hidden: !!world.hidden || !!level.hidden })));
  const gameObjectsConfigText = await gameObjectsConfigPromise;
  const gameObjectsConfig = parse(gameObjectsConfigText) as GameObjectsConfig;
  return { levels, gameObjectsConfig, worlds };
}

export async function loadLevel(entry: CampaignLevelSummary, locale = DEFAULT_LOCALE): Promise<CampaignLevel> {
  const version = entry.contentVersion;
  const isExample = entry.worldId === EXAMPLES_WORLD_ID;
  const base = `${isExample ? EXAMPLES_BASE : LEVELS_BASE}/${encodeURIComponent(entry.levelId)}`;
  const markdownPath = (name: string) => isExample
    ? `${base}/${encodeURIComponent(locale)}/${name}.md`
    : `${base}/${name}.${encodeURIComponent(locale)}.md`;
  const [yamlText, objectiveMarkdown, tutorialMarkdown] = await Promise.all([
    readText(`${base}/level.yaml`, version),
    readText(markdownPath("objective"), version).catch(() => ""),
    readText(markdownPath("tutorial"), version).catch(() => ""),
  ]);
  const definition = parse(yamlText) as LevelDefinitionYaml;
  if (definition.kind !== "quiz" && (!objectiveMarkdown || !tutorialMarkdown)) {
    throw new Error(`Missing objective or tutorial markdown for ${entry.levelId}.`);
  }
  if (definition.levelId !== entry.levelId) {
    throw new Error(`Level id mismatch in the definition for ${entry.levelId}.`);
  }
  if (definition.options?.interactive !== undefined && typeof definition.options.interactive !== "boolean") {
    throw new Error(`${base}/level.yaml options.interactive must be a boolean.`);
  }
  assertLearningObjectives(definition.learningObjectives, `${base}/level.yaml learningObjectives`);
  const sourceFile = (file: string, extension: "html" | "css") => {
    if (!new RegExp(`^[a-z0-9-]+\\.${extension}$`).test(file)) throw new Error(`Invalid source filename for ${entry.levelId}: ${file}`);
    return `${base}/${file}`;
  };
  const isQuiz = definition.kind === "quiz";
  const readSource = (file: string) => isQuiz ? readText(file, version).catch(() => "") : readText(file, version);
  const initialPagePromise = readSource(sourceFile("index.html", "html"));
  const initialCssPromise = readSource(sourceFile("index.css", "css"));
  const [initialPage, initialCss, solutionPage, solutionCss, systemCss] = await Promise.all([
    initialPagePromise,
    initialCssPromise,
    definition.source?.solutionHtml === "index.html" ? initialPagePromise : readSource(sourceFile(definition.source?.solutionHtml ?? "solution.html", "html")),
    definition.source?.solutionCss === "index.css" ? initialCssPromise : readSource(sourceFile(definition.source?.solutionCss ?? "solution.css", "css")),
    definition.source?.systemCss ? readText(sourceFile(definition.source.systemCss, "css"), version) : Promise.resolve(""),
  ]);
  const kind = normalizeLevelKind(definition.kind) ?? "runner";
  const initial: LevelCodeVersion = {
    html: kind === "runner" ? sourceHtml(initialPage, `${base}/index.html`) : initialPage,
    css: initialCss,
  };
  const solution: LevelCodeVersion = {
    html: kind === "runner" ? sourceHtml(solutionPage, `${base}/solution.html`) : solutionPage,
    css: solutionCss,
  };
  return {
    levelId: entry.levelId,
    learningObjectives: definition.learningObjectives,
    contentVersion: version,
    worldId: entry.worldId,
    worldName: entry.worldName,
    hidden: entry.hidden,
    kind,
    builder: definition.builder ?? definition.boss,
    quiz: definition.quiz,
    title: entry.title,
    shortDescription: entry.shortDescription,
    slideFormat: "markdown",
    objectiveHtml: normalizeBuilderObjective(objectiveMarkdown, definition.kind),
    tutorialHtml: tutorialMarkdown,
    source: {
      solutionHtml: definition.source?.solutionHtml ?? "solution.html",
      solutionCss: definition.source?.solutionCss ?? "solution.css",
      ...(systemCss ? { systemCss: "system.css" as const } : {}),
    },
    ...(systemCss ? { systemCss } : {}),
    initial,
    solution,
    options: normalizeLevelOptions(definition.options),
    scoring: definition.scoring,
    restrictions: normalizeLevelRestrictions(definition.restrictions),
  };
}

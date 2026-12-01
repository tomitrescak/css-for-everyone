import { access, mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { parse, stringify } from "yaml";
import { assertLearningObjectives, normalizeLevelOptions, normalizeLevelRestrictions, type CampaignLevel } from "./level-types";

const LEVELS_ROOT = path.join(process.cwd(), "public", "game", "levels");
const EXAMPLES_ROOT = path.join(process.cwd(), "public", "game", "examples");

export type PublicLevelIndexEntry = {
  id: string;
  name: string;
  shortDescription: string;
  kind?: CampaignLevel["kind"];
  hidden?: boolean;
  version?: string | number;
};

export type PublicLevelIndexWorld = {
  id: string;
  name: string;
  hidden?: boolean;
  levels: PublicLevelIndexEntry[];
};

export type PublicLevelIndex = {
  version?: string | number;
  worlds: PublicLevelIndexWorld[];
};

type LevelDefinition = {
  schemaVersion: 1;
  levelId: string;
  learningObjectives: string[];
  kind?: CampaignLevel["kind"];
  boss?: CampaignLevel["boss"];
  quiz?: CampaignLevel["quiz"];
  source: NonNullable<CampaignLevel["source"]>;
  scoring: CampaignLevel["scoring"];
  options: CampaignLevel["options"];
  restrictions: CampaignLevel["restrictions"];
};

export function isSafeLevelSegment(value: string) {
  return /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(value);
}

function indexPath(locale: string) {
  return path.join(LEVELS_ROOT, `levels.${locale}.json`);
}

function levelPath(levelId: string) {
  return path.join(LEVELS_ROOT, levelId);
}

function levelDirectory(levelId: string, worldId: string) {
  return worldId === "examples"
    ? path.join(EXAMPLES_ROOT, levelId)
    : levelPath(levelId);
}

function markdownPath(directory: string, worldId: string, locale: string, name: string) {
  return worldId === "examples"
    ? path.join(directory, locale, `${name}.md`)
    : path.join(directory, `${name}.${locale}.md`);
}

export async function readPublicIndex(locale: string): Promise<PublicLevelIndex> {
  const index = JSON.parse(await readFile(indexPath(locale), "utf8")) as PublicLevelIndex;
  if (!Array.isArray(index.worlds)) throw new Error(`The public level index for ${locale} has no worlds list.`);
  return index;
}

export async function writePublicIndex(locale: string, index: PublicLevelIndex) {
  const destination = indexPath(locale);
  const temporary = `${destination}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(index, null, 2)}\n`, "utf8");
  await rename(temporary, destination);
}

async function loadIndexedLevel(
  locale: string,
  index: PublicLevelIndex,
  world: PublicLevelIndexWorld,
  entry: PublicLevelIndexEntry,
): Promise<CampaignLevel> {
  const directory = levelDirectory(entry.id, world.id);
  const localizedMarkdownPath = (name: string) => markdownPath(directory, world.id, locale, name);
  const definitionText = await readFile(path.join(directory, "level.yaml"), "utf8");
  const definition = parse(definitionText) as LevelDefinition;
  const readSource = (file: string) => definition.kind === "quiz"
    ? readFile(file, "utf8").catch(() => "")
    : readFile(file, "utf8");
  const [objectiveHtml, tutorialHtml, initialHtml, initialCss] = await Promise.all([
    readSource(localizedMarkdownPath("objective")),
    readSource(localizedMarkdownPath("tutorial")),
    readSource(path.join(directory, "index.html")),
    readSource(path.join(directory, "index.css")),
  ]);
  if (definition.levelId !== entry.id) throw new Error(`Level ID mismatch in the public definition for ${entry.id}.`);
  assertLearningObjectives(definition.learningObjectives, `${entry.id}/level.yaml learningObjectives`);
  const source = definition.source ?? { solutionHtml: "solution.html", solutionCss: "solution.css" };
  const [solutionHtml, solutionCss, systemCss] = await Promise.all([
    source.solutionHtml === "index.html"
      ? initialHtml
      : readSource(path.join(directory, source.solutionHtml)),
    source.solutionCss === "index.css"
      ? initialCss
      : readSource(path.join(directory, source.solutionCss)),
    source.systemCss ? readFile(path.join(directory, source.systemCss), "utf8") : "",
  ]);

  return {
    levelId: entry.id,
    learningObjectives: definition.learningObjectives,
    contentVersion: entry.version ?? index.version,
    worldId: world.id,
    worldName: world.name,
    hidden: !!world.hidden || !!entry.hidden,
    kind: definition.kind ?? "runner",
    boss: definition.boss,
    quiz: definition.quiz,
    title: entry.name,
    shortDescription: entry.shortDescription,
    slideFormat: "markdown",
    objectiveHtml,
    tutorialHtml,
    source,
    ...(systemCss ? { systemCss } : {}),
    initial: { html: initialHtml, css: initialCss },
    solution: { html: solutionHtml, css: solutionCss },
    options: normalizeLevelOptions(definition.options),
    scoring: definition.scoring,
    restrictions: normalizeLevelRestrictions(definition.restrictions),
  };
}

export async function readPublicLevel(locale: string, worldId: string, levelId: string): Promise<CampaignLevel | null> {
  const index = await readPublicIndex(locale);
  const world = index.worlds.find((entry) => entry.id === worldId);
  const level = world?.levels.find((entry) => entry.id === levelId);
  return world && level ? loadIndexedLevel(locale, index, world, level) : null;
}

export async function readPublicLevels(locale: string): Promise<CampaignLevel[]> {
  const index = await readPublicIndex(locale);
  return Promise.all(index.worlds.flatMap((world) =>
    world.levels.map((level) => loadIndexedLevel(locale, index, world, level)),
  ));
}

async function atomicWrite(destination: string, contents: string) {
  await mkdir(path.dirname(destination), { recursive: true });
  const temporary = `${destination}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, contents, "utf8");
  await rename(temporary, destination);
}

function definitionFor(level: CampaignLevel): LevelDefinition {
  const learningObjectives = level.learningObjectives.map((objective) => objective.trim()).filter(Boolean);
  assertLearningObjectives(learningObjectives, `${level.levelId}.learningObjectives`);
  return {
    schemaVersion: 1,
    levelId: level.levelId,
    learningObjectives,
    ...(level.kind ? { kind: level.kind } : {}),
    ...(level.boss ? { boss: level.boss } : {}),
    ...(level.quiz ? { quiz: level.quiz } : {}),
    source: {
      solutionHtml: level.source?.solutionHtml ?? "solution.html",
      solutionCss: level.source?.solutionCss ?? "solution.css",
      ...(level.systemCss?.trim() ? { systemCss: "system.css" as const } : {}),
    },
    scoring: level.scoring,
    options: level.options,
    restrictions: normalizeLevelRestrictions(level.restrictions),
  };
}

async function writeLevelFiles(locale: string, level: CampaignLevel) {
  const worldId = level.worldId ?? "";
  const directory = levelDirectory(level.levelId, worldId);
  const source = level.source ?? { solutionHtml: "solution.html", solutionCss: "solution.css" };
  await Promise.all([
    atomicWrite(path.join(directory, "level.yaml"), stringify(definitionFor(level))),
    atomicWrite(path.join(directory, "index.html"), level.initial.html),
    atomicWrite(path.join(directory, "index.css"), level.initial.css),
    atomicWrite(markdownPath(directory, worldId, locale, "objective"), level.objectiveHtml),
    atomicWrite(markdownPath(directory, worldId, locale, "tutorial"), level.tutorialHtml),
    source.solutionHtml === "solution.html"
      ? atomicWrite(path.join(directory, "solution.html"), level.solution.html)
      : rm(path.join(directory, "solution.html"), { force: true }),
    source.solutionCss === "solution.css"
      ? atomicWrite(path.join(directory, "solution.css"), level.solution.css)
      : rm(path.join(directory, "solution.css"), { force: true }),
    level.systemCss?.trim()
      ? atomicWrite(path.join(directory, "system.css"), level.systemCss)
      : rm(path.join(directory, "system.css"), { force: true }),
  ]);
}

export async function writePublicLevel(locale: string, worldId: string, level: CampaignLevel) {
  const index = await readPublicIndex(locale);
  const world = index.worlds.find((entry) => entry.id === worldId);
  const entry = world?.levels.find((item) => item.id === level.levelId);
  if (!world || !entry) throw new Error(`Level ${level.levelId} is not registered in world ${worldId}.`);

  const source = level.source ?? { solutionHtml: "solution.html", solutionCss: "solution.css" };
  const savedLevel = { ...level, source, worldId, worldName: world.name };
  await writeLevelFiles(locale, savedLevel);
  entry.name = level.title;
  entry.shortDescription = level.shortDescription;
  if (level.kind && level.kind !== "runner") entry.kind = level.kind;
  else delete entry.kind;
  if (level.hidden !== undefined) {
    if (level.hidden) entry.hidden = true;
    else delete entry.hidden;
  }
  await writePublicIndex(locale, index);
}

export async function createPublicLevel(locale: string, worldId: string, level: CampaignLevel) {
  const index = await readPublicIndex(locale);
  const world = index.worlds.find((entry) => entry.id === worldId);
  if (!world) throw new Error(`World ${worldId} is not registered in levels.${locale}.json.`);
  if (index.worlds.some((entry) => entry.levels.some((item) => item.id === level.levelId))) {
    throw new Error(`Level ID “${level.levelId}” is already in use.`);
  }

  const directory = levelDirectory(level.levelId, worldId);
  await mkdir(directory);
  try {
    const source = level.source ?? { solutionHtml: "solution.html", solutionCss: "solution.css" };
    const savedLevel = { ...level, source, worldId, worldName: world.name };
    await writeLevelFiles(locale, savedLevel);
    world.levels.push({
      id: level.levelId,
      name: level.title,
      shortDescription: level.shortDescription,
      ...(level.kind && level.kind !== "runner" ? { kind: level.kind } : {}),
      ...(level.hidden ? { hidden: true } : {}),
    });
    await writePublicIndex(locale, index);
  } catch (error) {
    await rm(directory, { recursive: true, force: true });
    throw error;
  }
}

const LEVEL_ID_PATTERN = /^[0-9]{2}-[0-9]{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function localesWithIndex() {
  const entries = await readdir(LEVELS_ROOT, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const match = entry.isFile() ? entry.name.match(/^levels\.(.+)\.json$/) : null;
    return match ? [match[1]] : [];
  });
}

/** Remove a level's folder and de-register it from every locale index. */
export async function deletePublicLevel(levelId: string) {
  if (!LEVEL_ID_PATTERN.test(levelId)) throw new Error("Invalid level ID.");
  const worldIds = new Set<string>();
  for (const name of await localesWithIndex()) {
    const index = await readPublicIndex(name);
    for (const world of index.worlds) {
      if (world.levels.some((item) => item.id === levelId)) worldIds.add(world.id);
    }
    const worlds = index.worlds.map((world) => ({ ...world, levels: world.levels.filter((item) => item.id !== levelId) }));
    if (worlds.some((world, i) => world.levels.length !== index.worlds[i].levels.length)) {
      await writePublicIndex(name, { ...index, worlds });
    }
  }
  const directories = worldIds.size
    ? [...worldIds].map((worldId) => levelDirectory(levelId, worldId))
    : [levelPath(levelId)];
  await Promise.all(directories.map((directory) => rm(directory, { recursive: true, force: true })));
}

/**
 * Rename a level: move its folder, re-register it under the new ID in every
 * locale index (keeping its position), then write the saved content with the new ID.
 */
export async function renamePublicLevel(locale: string, worldId: string, oldId: string, level: CampaignLevel) {
  const newId = level.levelId;
  if (!LEVEL_ID_PATTERN.test(newId)) throw new Error("Level IDs use the XX-YY-name format.");

  const locales = await localesWithIndex();
  const indexes = new Map<string, PublicLevelIndex>();
  for (const name of locales) {
    const index = await readPublicIndex(name);
    if (index.worlds.some((world) => world.levels.some((item) => item.id === newId))) {
      throw new Error(`Level ID “${newId}” is already in use.`);
    }
    indexes.set(name, index);
  }
  const target = levelDirectory(newId, worldId);
  try {
    await access(target);
    throw new Error(`Level ID “${newId}” is already in use.`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  const source = levelDirectory(oldId, worldId);
  await rename(source, target);
  try {
    for (const [name, index] of indexes) {
      for (const world of index.worlds) {
        for (const item of world.levels) if (item.id === oldId) item.id = newId;
      }
      await writePublicIndex(name, index);
    }
    await writePublicLevel(locale, worldId, level);
  } catch (error) {
    await rename(target, source).catch(() => undefined);
    for (const [name, index] of indexes) {
      for (const world of index.worlds) {
        for (const item of world.levels) if (item.id === newId) item.id = oldId;
      }
      await writePublicIndex(name, index).catch(() => undefined);
    }
    throw error;
  }
}

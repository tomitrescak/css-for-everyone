import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" });
}

function nextVersion(version) {
  if (version === undefined) return 1;
  if (typeof version === "number" || (typeof version === "string" && /^\d+$/.test(version))) {
    const number = Number(version);
    if (!Number.isSafeInteger(number) || number < 0 || number === Number.MAX_SAFE_INTEGER) {
      throw new Error(`Cannot increment version ${version}.`);
    }
    return typeof version === "string" ? String(number + 1) : number + 1;
  }
  if (typeof version !== "string" || !version) throw new Error(`Invalid version: ${version}`);
  const match = /^(.*)-(\d+)$/.exec(version);
  if (!match) return `${version}-1`;
  const number = Number(match[2]);
  if (!Number.isSafeInteger(number) || number === Number.MAX_SAFE_INTEGER) {
    throw new Error(`Cannot increment version ${version}.`);
  }
  return `${match[1]}-${number + 1}`;
}

const changedFiles = git("diff", "--cached", "--name-only", "--no-renames", "-z", "--").split("\0").filter(Boolean);
const changed = new Set();
for (const file of changedFiles) {
  const match = /^public\/game\/(levels|examples)\/([^/]+)\//.exec(file);
  if (match) changed.add(`${match[1]}/${match[2]}`);
}
const indexChanged = changedFiles.some((file) => /^public\/game\/levels\/levels\.[^/]+\.json$/.test(file));
if (!changed.size && !indexChanged) process.exit(0);

const hasHead = spawnSync("git", ["rev-parse", "--verify", "-q", "HEAD"], { stdio: "ignore" }).status === 0;
const indexes = git("ls-files", "-z", "--", "public/game/levels/levels.*.json").split("\0").filter(Boolean);
const updates = [];

for (const indexPath of indexes) {
  const stagedText = git("show", `:${indexPath}`);
  const index = JSON.parse(stagedText);
  const oldExists = hasHead && git("ls-tree", "--name-only", "HEAD", "--", indexPath).trim() !== "";
  const oldIndex = oldExists ? JSON.parse(git("show", `HEAD:${indexPath}`)) : null;
  let modified = false;
  for (const world of index.worlds) {
    for (const level of world.levels) {
      const location = `${world.id === "examples" ? "examples" : "levels"}/${level.id}`;
      if (!changed.has(location)) continue;
      const oldWorld = oldIndex?.worlds.find((entry) => entry.id === world.id);
      const oldLevel = oldWorld?.levels.find((entry) => entry.id === level.id);
      const oldVersion = oldLevel?.version ?? oldIndex?.version;
      const currentVersion = level.version ?? index.version;
      if (oldLevel && level.version !== undefined && String(currentVersion) !== String(oldVersion)) continue;
      level.version = nextVersion(currentVersion);
      modified = true;
      console.log(`${indexPath}: ${world.id}/${level.id} -> ${level.version}`);
    }
  }
  if (modified) {
    if (readFileSync(indexPath, "utf8") !== stagedText) {
      throw new Error(`${indexPath} has unstaged changes. Stage or temporarily remove them before committing.`);
    }
    updates.push([indexPath, `${JSON.stringify(index, null, 2)}\n`]);
  }
}

if (updates.length || indexChanged) {
  const versionPath = "app/level-index-version.ts";
  const versionPattern = /^export const LEVEL_INDEX_VERSION = (\d+);$/m;
  if (spawnSync("git", ["cat-file", "-e", `:${versionPath}`], { stdio: "ignore" }).status !== 0) {
    throw new Error(`${versionPath} is missing from the Git index. Stage it before committing.`);
  }
  const stagedVersionText = git("show", `:${versionPath}`);
  const currentMatch = versionPattern.exec(stagedVersionText);
  if (!currentMatch) throw new Error(`${versionPath} must export a numeric LEVEL_INDEX_VERSION.`);
  const oldVersionExists = hasHead && spawnSync("git", ["cat-file", "-e", `HEAD:${versionPath}`], { stdio: "ignore" }).status === 0;
  const oldVersionText = oldVersionExists ? git("show", `HEAD:${versionPath}`) : null;
  const oldMatch = oldVersionText === null ? null : versionPattern.exec(oldVersionText);
  if (oldVersionExists && !oldMatch) throw new Error(`HEAD:${versionPath} must export a numeric LEVEL_INDEX_VERSION.`);
  if (oldMatch && currentMatch[1] === oldMatch[1]) {
    if (readFileSync(versionPath, "utf8") !== stagedVersionText) {
      throw new Error(`${versionPath} has unstaged changes. Stage or temporarily remove them before committing.`);
    }
    const version = nextVersion(currentMatch[1]);
    updates.push([versionPath, stagedVersionText.replace(versionPattern, `export const LEVEL_INDEX_VERSION = ${version};`)]);
    console.log(`${versionPath} -> ${version}`);
  }
}

for (const [file, text] of updates) {
  writeFileSync(file, text);
  git("add", "--", file);
}

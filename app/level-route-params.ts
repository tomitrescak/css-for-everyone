import fs from "node:fs";
import path from "node:path";
import { DEFAULT_WORLD_ID, isLegacyLevelWorld } from "./level-routes";
type LevelSummary = { id: string };
type WorldSummary = { id: string; levels: LevelSummary[] };

export function getLevelRouteParams() {
  const levelsRoot = path.join(process.cwd(), "public/game/levels");
  const examplesRoot = path.join(process.cwd(), "public/game/examples");
  const params: Array<{ locale: string; world: string; level: string }> = [];
  for (const file of fs.readdirSync(levelsRoot, { withFileTypes: true })) {
    const locale = file.isFile() ? file.name.match(/^levels\.(.+)\.json$/)?.[1] : undefined;
    if (!locale) continue;
    const indexPath = path.join(levelsRoot, file.name);
    const index = JSON.parse(fs.readFileSync(indexPath, "utf8")) as { worlds?: WorldSummary[] };
    for (const world of index.worlds ?? []) {
      for (const entry of world.levels ?? []) {
        const yamlPath = path.join(world.id === "examples" ? examplesRoot : levelsRoot, entry.id, "level.yaml");
        if (!fs.existsSync(yamlPath)) continue;
        params.push({ locale, world: world.id, level: entry.id });
        if (isLegacyLevelWorld(DEFAULT_WORLD_ID, world.id)) {
          params.push({ locale, world: DEFAULT_WORLD_ID, level: entry.id });
        }
      }
    }
  }
  return params;
}

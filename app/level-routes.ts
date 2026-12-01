import type { CampaignLevel } from "./level-types";

export const DEFAULT_WORLD_ID = "selectors";

export function isLegacyLevelWorld(requestedWorld: string | undefined, actualWorld: string | undefined) {
  return requestedWorld === DEFAULT_WORLD_ID && actualWorld === "advanced-selectors";
}

export function findRoutedLevel<T extends Pick<CampaignLevel, "levelId" | "worldId">>(
  levels: T[], levelId: string | undefined, world: string | undefined,
) {
  if (!levelId) return undefined;
  return levels.find((level) => level.levelId === levelId && (!world || (level.worldId ?? DEFAULT_WORLD_ID) === world))
    ?? levels.find((level) => level.levelId === levelId && isLegacyLevelWorld(world, level.worldId));
}

function routePart(value: string) {
  return encodeURIComponent(value);
}

export function gameLevelPath(locale: string, level: Pick<CampaignLevel, "levelId" | "worldId">) {
  const worldId = level.worldId ?? DEFAULT_WORLD_ID;
  return `/gem-runner/${routePart(locale)}/${routePart(worldId)}/${routePart(level.levelId)}/`;
}

export function adminLevelPath(locale: string, level: Pick<CampaignLevel, "levelId" | "worldId">) {
  return `/admin${gameLevelPath(locale, level)}`;
}

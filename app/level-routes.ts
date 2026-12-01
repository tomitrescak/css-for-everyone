import type { CampaignLevel } from "./level-types";

export const DEFAULT_WORLD_ID = "selectors";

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

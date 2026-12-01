import type { CampaignLevelSummary } from "./level-types";

export function nextVisibleLevel(levels: CampaignLevelSummary[], currentId: string) {
  const visible = levels.filter((level) => !level.hidden);
  const index = visible.findIndex((level) => level.levelId === currentId);
  return index < 0 ? undefined : visible[index + 1];
}

export function moveLevel(
  levels: CampaignLevelSummary[],
  sourceId: string,
  worldId: string,
  targetId: string | null,
  position: "before" | "after",
  defaultWorldId: string,
  worldName?: string,
): CampaignLevelSummary[] {
  const source = levels.find((level) => level.levelId === sourceId);
  const target = targetId ? levels.find((level) => level.levelId === targetId) : undefined;
  if (!source || sourceId === targetId || (targetId && (!target || (target.worldId ?? defaultWorldId) !== worldId))) return levels;
  const next = levels.filter((level) => level.levelId !== sourceId);
  const targetIndex = targetId ? next.findIndex((level) => level.levelId === targetId) : -1;
  let insertion = targetIndex < 0 ? next.length : targetIndex + (position === "after" ? 1 : 0);
  if (targetIndex < 0) {
    const last = next.reduce((index, level, i) => (level.worldId ?? defaultWorldId) === worldId ? i : index, -1);
    if (last >= 0) insertion = last + 1;
  }
  next.splice(insertion, 0, { ...source, worldId, worldName: worldName ?? source.worldName });
  return next;
}

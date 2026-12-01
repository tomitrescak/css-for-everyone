"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import CampaignGame from "./campaign-game";
import CampaignProgressBar from "./campaign-progress-bar";
import type { GameObjectsConfig } from "./game-engine";
import { DEFAULT_LOCALE, loadCampaign, loadLevel } from "./level-loader";
import { adminLevelPath, DEFAULT_WORLD_ID, findRoutedLevel, gameLevelPath } from "./level-routes";
import { CURRENT_LEVEL_KEY, type CampaignLevel, type CampaignLevelSummary } from "./level-types";
import {
  captureProgressStore,
  loadCampaignState,
  type CampaignUserState,
} from "./campaign-progress";

export type WorldEmbedOptions = { speed: number; delay: number; version: "initial" | "solution" };

export default function HomePage({ locale = DEFAULT_LOCALE, world, levelId: routeLevelId, embedOptions }: { locale?: string; world?: string; levelId?: string; embedOptions?: WorldEmbedOptions } = {}) {
  const router = useRouter();
  const [levels, setLevels] = useState<CampaignLevelSummary[]>([]);
  const [selected, setSelected] = useState<CampaignLevel | null>(null);
  const [gameObjectsConfig, setGameObjectsConfig] = useState<GameObjectsConfig | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");
  const progressLoadRef = useRef<{
    locale: string;
    promise: Promise<CampaignUserState>;
  } | null>(null);

  useEffect(() => {
    let disposed = false;
    setError("");
    captureProgressStore(window.location.search);
    if (!progressLoadRef.current || progressLoadRef.current.locale !== locale) {
      progressLoadRef.current = { locale, promise: loadCampaignState(locale) };
    }
    void Promise.all([
      loadCampaign(locale, {
        directLevelId: routeLevelId,
        directWorldId: world,
      }),
      progressLoadRef.current.promise,
    ]).then(async ([{ levels: loadedLevels, gameObjectsConfig: config }]) => {
        if (disposed) return;
        const library = loadedLevels;
        const visibleLevels = library.filter((level) => !level.hidden);
        const storedId = window.localStorage.getItem(CURRENT_LEVEL_KEY);
        const routed = findRoutedLevel(library, routeLevelId, world);
        const stored = !routeLevelId ? visibleLevels.find((level) => level.levelId === storedId) : undefined;
        const current = routed ?? stored ?? visibleLevels[0];
        const loaded = current ? await loadLevel(current, locale) : null;
        if (disposed) return;
        setLevels(routed?.hidden ? [...visibleLevels, routed] : visibleLevels);
        setGameObjectsConfig(config);
        setSelected(loaded);
        setSelectedId(current?.levelId ?? "");
        if (current && (!routed || !routeLevelId || (!embedOptions && world && (current.worldId ?? DEFAULT_WORLD_ID) !== world))) {
          router.replace(`${gameLevelPath(locale, current)}${window.location.search}${window.location.hash}`);
        }
      })
      .catch((loadError: unknown) => { if (!disposed) setError(loadError instanceof Error ? loadError.message : "Level data failed to load."); });
    return () => { disposed = true; };
  }, [locale, routeLevelId, world]);

  const selectLevel = (levelId: string) => {
    const level = levels.find((entry) => entry.levelId === levelId);
    if (!level || level.hidden) return;
    window.localStorage.setItem(CURRENT_LEVEL_KEY, levelId);
    if (levelId === selectedId) return;
    router.push(gameLevelPath(locale, level), { scroll: false });
  };

  if (error) return <main className="appLoading">Unable to start Gem Runner: {error}</main>;
  if (!gameObjectsConfig) return <main className="appLoading">Loading Gem Runner…</main>;
  if (!levels.length) return <main className="appLoading"><p className="appEmptyState">No levels are registered for {locale}.<a href="/admin">Open Level Admin to create one.</a></p></main>;
  if (!selectedId || !selected || (routeLevelId && levels.some((level) => level.levelId === routeLevelId && (!world || level.worldId === world)) && selected.levelId !== routeLevelId)) return <main className="appLoading">Loading Gem Runner…</main>;
  if (embedOptions) {
    if (selected.kind && selected.kind !== "runner") return <main className="appLoading">Only runner levels can be embedded as a world.</main>;
    return <CampaignGame levels={[selected]} gameObjectsConfig={gameObjectsConfig} selectedId={selectedId} onSelectLevel={() => {}} locale={locale} playbackOnly embedOnly autoRun playbackSource={selected[embedOptions.version]} speedMultiplier={embedOptions.speed} repeatDelayMs={embedOptions.delay} />;
  }
  return <>
    <CampaignProgressBar levels={levels.filter((level) => !level.hidden)} locale={locale} selectedId={selectedId} onSelectLevel={selectLevel} adminHref={adminLevelPath(locale, selected)} />
    <CampaignGame levels={[selected]} navigationLevels={levels} gameObjectsConfig={gameObjectsConfig} selectedId={selectedId} onSelectLevel={selectLevel} locale={locale} />
  </>;
}

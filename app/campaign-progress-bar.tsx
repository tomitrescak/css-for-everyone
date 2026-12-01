"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./campaign.module.css";
import { readCampaignProgress, type CampaignProgress } from "./campaign-progress";
import { DEFAULT_WORLD_ID } from "./level-routes";
import { moveLevel } from "./level-order";
import { levelKindLabel, levelTitleLabel, type CampaignLevelSummary } from "./level-types";
import LevelSelector from "./level-selector";
import { MAXIMIZE_EVENT, readMaximized, writeMaximized } from "./maximize-state";

type LevelDrop = { worldId: string; levelId: string | null; position: "before" | "after" };

export default function CampaignProgressBar({ levels, locale, selectedId, onSelectLevel, adminWorlds, onReorderLevel }: {
  levels: CampaignLevelSummary[];
  locale: string;
  selectedId: string;
  onSelectLevel: (levelId: string) => void;
  adminWorlds?: Array<{ id: string; name: string; hidden?: boolean }>;
  onReorderLevel?: (sourceId: string, targetWorldId: string, targetId: string | null, position: "before" | "after") => Promise<void>;
}) {
  const [progress, setProgress] = useState<CampaignProgress>({});
  const [open, setOpen] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [expandedWorld, setExpandedWorld] = useState<{ selectedId: string; worldId: string } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [drop, setDrop] = useState<LevelDrop | null>(null);
  const [reordering, setReordering] = useState(false);
  const [tooltip, setTooltip] = useState<{ level: CampaignLevelSummary; world: string; left: number; top: number } | null>(null);
  const worldListId = useId();
  const tooltipId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const currentBadgeRef = useRef<HTMLButtonElement>(null);
  const badgeItems = useRef(new Map<string, HTMLLIElement>());
  const badgePositions = useRef(new Map<string, DOMRect>());
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const update = () => document.documentElement.style.setProperty("--campaign-header-height", `${header.getBoundingClientRect().height}px`);
    const observer = new ResizeObserver(update);
    observer.observe(header);
    update();
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--campaign-header-height");
    };
  }, []);
  useEffect(() => {
    setMaximized(readMaximized());
    const sync = () => setMaximized(readMaximized());
    window.addEventListener(MAXIMIZE_EVENT, sync);
    return () => window.removeEventListener(MAXIMIZE_EVENT, sync);
  }, []);
  const refresh = useCallback(() => setProgress(readCampaignProgress(locale)), [locale]);
  useEffect(() => {
    refresh();
    const onProgress = (event: Event) => {
      if ((event as CustomEvent<{ locale?: string }>).detail?.locale === locale) refresh();
    };
    window.addEventListener("gem-runner-progress", onProgress);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("gem-runner-progress", onProgress);
      window.removeEventListener("storage", refresh);
    };
  }, [locale, refresh]);

  const completed = levels.filter((level) => progress[level.levelId]).length;
  const percentage = levels.length ? Math.round(completed / levels.length * 100) : 0;
  const previewLevels = useMemo(() => {
    if (!draggingId || !drop || draggingId === drop.levelId) return levels;
    const source = levels.find((level) => level.levelId === draggingId);
    if (!source) return levels;
    if ((source.worldId ?? DEFAULT_WORLD_ID) !== drop.worldId) return levels;
    return moveLevel(levels, draggingId, drop.worldId, drop.levelId, drop.position, DEFAULT_WORLD_ID);
  }, [levels, draggingId, drop]);
  const worlds = Array.from(levels.reduce((groups, level) => {
    const id = level.worldId ?? DEFAULT_WORLD_ID;
    const group = groups.get(id) ?? {
      id,
      name: level.worldName ?? (id === DEFAULT_WORLD_ID ? "Selectors" : id.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())),
      levels: [] as CampaignLevelSummary[],
    };
    group.levels.push(level);
    groups.set(id, group);
    return groups;
  }, new Map<string, { id: string; name: string; levels: CampaignLevelSummary[] }>(
    adminWorlds?.map((world) => [world.id, { id: world.id, name: world.name, levels: [] }]) ?? [],
  )).values());
  const selectedWorld = levels.find((level) => level.levelId === selectedId)?.worldId ?? DEFAULT_WORLD_ID;
  const activeWorld = expandedWorld?.selectedId === selectedId ? expandedWorld.worldId : selectedWorld;
  const selectedIndex = levels.findIndex((level) => level.levelId === selectedId);
  const selectedLevel = selectedIndex >= 0 ? levels[selectedIndex] : undefined;
  const previousLevel = selectedIndex > 0 ? levels[selectedIndex - 1] : undefined;
  const nextLevel = selectedIndex >= 0 ? levels[selectedIndex + 1] : undefined;

  useLayoutEffect(() => {
    const current = new Map<string, DOMRect>();
    badgeItems.current.forEach((element, id) => current.set(id, element.getBoundingClientRect()));
    if (!draggingId && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) current.forEach((rect, id) => {
      const previous = badgePositions.current.get(id);
      const element = badgeItems.current.get(id);
      if (!previous || !element) return;
      const dx = previous.left - rect.left;
      const dy = previous.top - rect.top;
      if (dx || dy) element.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
    badgePositions.current = current;
  }, [levels, previewLevels, activeWorld, draggingId]);

  useEffect(() => {
    const hide = () => setTooltip(null);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => { window.removeEventListener("scroll", hide, true); window.removeEventListener("resize", hide); };
  }, []);

  const showTooltip = (element: HTMLButtonElement, level: CampaignLevelSummary, world: string) => {
    if (draggingId) return;
    const rect = element.getBoundingClientRect();
    setTooltip({ level, world, left: Math.max(8, Math.min(rect.left + rect.width / 2 - 125, window.innerWidth - 258)), top: rect.bottom + 9 });
  };
  const updateDrop = (next: LevelDrop) => setDrop((current) =>
    current?.worldId === next.worldId && current.levelId === next.levelId && current.position === next.position ? current : next,
  );
  const finishDrop = (target: LevelDrop) => {
    const source = draggingId;
    setDraggingId(null);
    setDrop(null);
    if (!source || !onReorderLevel || source === target.levelId) return;
    setReordering(true);
    void onReorderLevel(source, target.worldId, target.levelId, target.position).finally(() => setReordering(false));
  };

  const worldPills = worlds.map((world, index) => {
    const draggingWorld = levels.find((level) => level.levelId === draggingId)?.worldId ?? DEFAULT_WORLD_ID;
    const expanded = world.id === activeWorld || (!!draggingId && world.id === draggingWorld);
    const worldCompleted = world.levels.filter((level) => progress[level.levelId]).length;
    const listId = `${worldListId}-world-${index}`;
    return <div key={world.id} className={`${styles.progressWorld} ${expanded ? styles.progressWorldActive : ""} ${draggingId && drop?.worldId === world.id ? styles.progressWorldDropTarget : ""}`}>
      <button
        type="button"
        className={styles.progressWorldButton}
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        aria-label={`${world.name}, ${worldCompleted} of ${world.levels.length} levels completed`}
        onClick={() => setExpandedWorld({ selectedId, worldId: world.id })}
        onDragOver={onReorderLevel && draggingId ? (event) => {
          event.preventDefault();
          setExpandedWorld({ selectedId, worldId: world.id });
          updateDrop({ worldId: world.id, levelId: null, position: "after" });
        } : undefined}
        onDrop={onReorderLevel && draggingId ? (event) => {
          event.preventDefault();
          finishDrop({ worldId: world.id, levelId: null, position: "after" });
        } : undefined}
      >
        {world.name} <span>{worldCompleted}/{world.levels.length}</span>{adminWorlds?.find((entry) => entry.id === world.id)?.hidden && <span> · hidden</span>}
      </button>
      {expanded && <ol id={listId} className={styles.progressBadges} aria-label={`${world.name} levels`}>
        {world.levels.map((level, index) => {
          const result = progress[level.levelId];
          const status = result ? `Completed · Best ${result.bestScore}% · Latest ${result.latestScore}%` : "Not completed";
          const current = level.levelId === selectedId;
          const previewIndex = previewLevels.filter((item) => (item.worldId ?? DEFAULT_WORLD_ID) === world.id).findIndex((item) => item.levelId === level.levelId);
          return <li key={level.levelId} ref={(node) => { if (node) badgeItems.current.set(level.levelId, node); else badgeItems.current.delete(level.levelId); }} className={`${styles.progressBadgeItem} ${draggingId === level.levelId ? styles.progressBadgeDragging : ""}`}
            style={draggingId && previewIndex >= 0 ? { transform: `translateX(${(previewIndex - index) * 22}px)` } : undefined}
            onDragOver={onReorderLevel && draggingId ? (event) => {
              event.preventDefault();
              event.stopPropagation();
              if (draggingId === level.levelId) return;
              const rect = event.currentTarget.getBoundingClientRect();
              updateDrop({ worldId: world.id, levelId: level.levelId, position: event.clientX < rect.left + rect.width / 2 ? "before" : "after" });
            } : undefined}
            onDrop={onReorderLevel && draggingId ? (event) => {
              event.preventDefault();
              event.stopPropagation();
              if (draggingId === level.levelId) {
                if (drop) finishDrop(drop);
                return;
              }
              const rect = event.currentTarget.getBoundingClientRect();
              finishDrop({ worldId: world.id, levelId: level.levelId, position: event.clientX < rect.left + rect.width / 2 ? "before" : "after" });
            } : undefined}>
            <button
              ref={current ? currentBadgeRef : undefined}
              type="button"
              className={`${styles.progressBadge} ${current ? styles.progressBadgeCurrent : ""}`}
              aria-label={`${levelTitleLabel(level)}, ${status}${current ? ", current level" : ""}`}
              aria-describedby={tooltip?.level.levelId === level.levelId ? tooltipId : undefined}
              aria-current={current ? "true" : undefined}
              onClick={() => onSelectLevel(level.levelId)}
              onMouseEnter={(event) => showTooltip(event.currentTarget, level, world.name)}
              onMouseLeave={() => setTooltip(null)}
              onFocus={(event) => showTooltip(event.currentTarget, level, world.name)}
              onBlur={() => setTooltip(null)}
              draggable={!!onReorderLevel && !reordering}
              onDragStart={onReorderLevel ? (event) => {
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", level.levelId);
                setTooltip(null);
                setDraggingId(level.levelId);
              } : undefined}
              onDragEnd={() => { setDraggingId(null); setDrop(null); }}
              onKeyDown={onReorderLevel ? (event) => {
                if (!event.altKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight") || reordering) return;
                event.preventDefault();
                const index = world.levels.findIndex((item) => item.levelId === level.levelId);
                const target = world.levels[index + (event.key === "ArrowLeft" ? -1 : 1)];
                if (!target) return;
                setReordering(true);
                void onReorderLevel(level.levelId, world.id, target.levelId, event.key === "ArrowLeft" ? "before" : "after").finally(() => setReordering(false));
              } : undefined}
            >{result && <svg className={styles.progressBadgeCheck} viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3.2 3.2L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>}</button>
          </li>;
        })}
      </ol>}
    </div>;
  });

  useEffect(() => {
    const badge = currentBadgeRef.current;
    const list = badge?.parentElement?.parentElement;
    if (!badge || !list) return;
    const badgeRect = badge.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    if (badgeRect.left < listRect.left) list.scrollLeft += badgeRect.left - listRect.left;
    if (badgeRect.right > listRect.right) list.scrollLeft += badgeRect.right - listRect.right;
  }, [activeWorld, selectedId]);

  return <section ref={headerRef} className={styles.campaignProgress} aria-label="Campaign progress" data-tour="campaign-progress">
    <div className={styles.progressSummary}>
      {onReorderLevel ? <div className={styles.progressLabel}><strong>LEVEL ADMIN</strong><small>Drag levels to reorder</small></div> : <button type="button" className={styles.progressLabel} aria-haspopup="dialog" aria-expanded={open} aria-label="Show all levels" title="Show all levels" onClick={() => setOpen(true)}>
        <strong>CAMPAIGN</strong><small>{completed} / {levels.length} levels · {percentage}%</small>
      </button>}
      <nav className={styles.progressLevelNavigation} aria-label="Level navigation" data-tour="level-navigation">
        <button type="button" className={styles.progressLevelButton} aria-label="Previous level" disabled={!previousLevel} onClick={() => previousLevel && onSelectLevel(previousLevel.levelId)}>‹</button>
        <div className={styles.progressLevelName} title={selectedLevel ? levelTitleLabel(selectedLevel) : undefined}>
          <small>{selectedLevel?.worldName ?? "CAMPAIGN"}</small>
          <strong>{selectedLevel ? levelTitleLabel(selectedLevel) : undefined}</strong>
        </div>
        <div className={styles.progressWorlds} aria-label="Worlds">{worldPills}</div>
        {!onReorderLevel && <button type="button" className={styles.progressHelpButton} aria-label="Show help for this level" title="Show help for this level" onClick={() => window.dispatchEvent(new Event("gem-runner-start-tour"))}>?</button>}
        {!onReorderLevel && <button
          type="button"
          className={styles.maximizeButton}
          aria-label={maximized ? "Restore window size" : "Maximise"}
          aria-pressed={maximized}
          title={maximized ? "Restore window size" : "Maximise to the whole window"}
          onClick={() => writeMaximized(!maximized)}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            {maximized ? <path d="M6 2v4H2M10 14v-4h4M14 6h-4V2M2 10h4v4" /> : <path d="M2 6V2h4M14 10v4h-4M10 2h4v4M6 14H2v-4" />}
          </svg>
        </button>}
        <button type="button" className={styles.progressLevelButton} aria-label="Next level" disabled={!nextLevel} onClick={() => nextLevel && onSelectLevel(nextLevel.levelId)}>›</button>
      </nav>
    </div>
    {!onReorderLevel && <LevelSelector open={open} levels={levels} activeLevel={selectedId} locale={locale} onClose={() => setOpen(false)} onSelect={(id) => { setOpen(false); onSelectLevel(id); }} />}
    {tooltip && createPortal(<div id={tooltipId} role="tooltip" className={styles.levelTooltip} style={{ left: tooltip.left, top: tooltip.top }}>
      <strong>{levelTitleLabel(tooltip.level)}</strong>
      <dl><div><dt>World</dt><dd>{tooltip.world}</dd></div><div><dt>ID</dt><dd>{tooltip.level.levelId}</dd></div><div><dt>Type</dt><dd>{levelKindLabel(tooltip.level.kind)}</dd></div></dl>
      {onReorderLevel && <small>Drag to reorder · Alt + ← / → to move</small>}
    </div>, document.body)}
  </section>;
}

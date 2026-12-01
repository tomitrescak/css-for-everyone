"use client";

import { type ReactNode, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./campaign.module.css";
import { readCampaignProgress, type CampaignProgress } from "./campaign-progress";
import { DEFAULT_WORLD_ID } from "./level-routes";
import { levelTitleLabel, type CampaignLevelSummary } from "./level-types";
import LevelSelector, { LevelTypeIcon } from "./level-selector";
import { MAXIMIZE_EVENT, readMaximized, writeMaximized } from "./maximize-state";

export default function CampaignProgressBar({ levels, locale, selectedId, onSelectLevel, adminWorlds, onReorderLevel, adminHref, adminActions }: {
  levels: CampaignLevelSummary[];
  locale: string;
  selectedId: string;
  onSelectLevel: (levelId: string) => void;
  adminWorlds?: Array<{ id: string; name: string; hidden?: boolean }>;
  onReorderLevel?: (sourceId: string, targetWorldId: string, targetId: string | null, position: "before" | "after") => Promise<void>;
  adminHref?: string;
  adminActions?: ReactNode;
}) {
  const [progress, setProgress] = useState<CampaignProgress>({});
  const [open, setOpen] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [showLocalAdminLink, setShowLocalAdminLink] = useState(false);
  const [viewWorld, setViewWorld] = useState<{ selectedId: string; worldId: string } | null>(null);
  const [tooltip, setTooltip] = useState<{ level: CampaignLevelSummary; left: number; top: number } | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const modalTriggerRef = useRef<HTMLButtonElement>(null);
  const tooltipId = useId();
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
    setShowLocalAdminLink(["localhost", "127.0.0.1", "::1"].includes(window.location.hostname));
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

  useEffect(() => {
    const hide = () => setTooltip(null);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => { window.removeEventListener("scroll", hide, true); window.removeEventListener("resize", hide); };
  }, []);

  const showTooltip = (element: HTMLButtonElement, level: CampaignLevelSummary) => {
    const rect = element.getBoundingClientRect();
    const width = Math.min(380, window.innerWidth - 16);
    setTooltip({ level, left: Math.max(8, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 8)), top: rect.bottom + 9 });
  };

  const worlds = Array.from(levels.reduce((groups, level) => {
    const id = level.worldId ?? DEFAULT_WORLD_ID;
    const group = groups.get(id) ?? {
      id,
      name: level.worldName ?? (id === DEFAULT_WORLD_ID ? "Basic Selectors" : id.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())),
      levels: [] as CampaignLevelSummary[],
    };
    group.levels.push(level);
    groups.set(id, group);
    return groups;
  }, new Map<string, { id: string; name: string; levels: CampaignLevelSummary[] }>(
    adminWorlds?.map((world) => [world.id, { id: world.id, name: world.name, levels: [] }]) ?? [],
  )).values());
  const selectedWorld = levels.find((level) => level.levelId === selectedId)?.worldId ?? DEFAULT_WORLD_ID;
  const worldId = viewWorld?.selectedId === selectedId ? viewWorld.worldId : selectedWorld;
  const world = worlds.find((item) => item.id === worldId) ?? worlds.find((item) => item.id === selectedWorld);
  const selectedIndex = levels.findIndex((level) => level.levelId === selectedId);
  const selectedLevel = selectedIndex >= 0 ? levels[selectedIndex] : undefined;
  const previousLevel = selectedIndex > 0 ? levels[selectedIndex - 1] : undefined;
  const nextLevel = selectedIndex >= 0 ? levels[selectedIndex + 1] : undefined;
  const tooltipResult = tooltip ? progress[tooltip.level.levelId] : undefined;
  const tooltipDate = tooltipResult ? new Date(tooltipResult.completedAt) : null;
  const setDisplayedWorld = (nextWorldId: string) => {
    setTooltip(null);
    setViewWorld({ selectedId, worldId: nextWorldId });
  };
  const worldPills = world && (() => {
    const worldCompleted = world.levels.filter((level) => progress[level.levelId]).length;
    return <>
      <div className={styles.progressWorld}>
        <select aria-label="Choose world" value={world.id} onChange={(event) => setDisplayedWorld(event.target.value)}>
          {worlds.map((item) => <option key={item.id} value={item.id}>{item.name} {item.levels.filter((level) => progress[level.levelId]).length}/{item.levels.length}{adminWorlds?.find((entry) => entry.id === item.id)?.hidden ? " · hidden" : ""}</option>)}
        </select>
        <svg className={styles.progressWorldSelectChevron} viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
      </div>
      <ol className={styles.progressPreview} aria-label={`${world.name} levels`}>
        {world.levels.map((level) => {
          const result = progress[level.levelId];
          const current = level.levelId === selectedId;
          const status = result ? `Completed · Best ${result.bestScore}% · Latest ${result.latestScore}%` : "Not completed";
          return <li key={level.levelId}>
            <button type="button" className={`${styles.progressBadge} ${result ? styles.progressBadgeCompleted : ""} ${current ? styles.progressBadgeCurrent : ""}`}
              aria-label={`${levelTitleLabel(level)}, ${status}${current ? ", current level" : ""}`}
              aria-current={current ? "true" : undefined}
              aria-describedby={tooltip?.level.levelId === level.levelId ? tooltipId : undefined}
              onClick={() => { setTooltip(null); onSelectLevel(level.levelId); }}
              onMouseEnter={(event) => showTooltip(event.currentTarget, level)}
              onMouseLeave={() => setTooltip(null)}
              onFocus={(event) => {
                const button = event.currentTarget;
                requestAnimationFrame(() => { if (document.activeElement === button) showTooltip(button, level); });
              }}
              onBlur={() => setTooltip(null)}
            ><LevelTypeIcon kind={level.kind} /></button>
          </li>;
        })}
      </ol>
      <button
        type="button"
        className={styles.progressWorldButton}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Show ${world.name} levels, ${worldCompleted} of ${world.levels.length} completed`}
        onClick={(event) => { setTooltip(null); modalTriggerRef.current = event.currentTarget; setOpen(true); }}
      >
        <svg className={styles.progressWorldChevron} viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
      </button>
    </>;
  })();

  return <section ref={headerRef} className={`${styles.campaignProgress} ${onReorderLevel ? styles.campaignProgressAdmin : ""} ${open ? styles.campaignProgressModalOpen : ""}`} aria-label="Campaign progress" data-tour="campaign-progress" data-campaign-header>
    <div className={styles.progressSummary}>
      {!onReorderLevel && <button type="button" className={styles.brand} aria-haspopup="dialog" aria-expanded={open} aria-label="Show all levels" title="Show all levels" onClick={(event) => { setTooltip(null); modalTriggerRef.current = event.currentTarget; setOpen(true); }}>
        <img src="/tiles/gem.png" alt="" /><span>GEM RUNNER</span>
      </button>}
      <nav className={styles.progressLevelNavigation} aria-label="Level navigation" data-tour="level-navigation">
        <div className={styles.progressLevelName} title={selectedLevel ? levelTitleLabel(selectedLevel) : undefined}>
          <small>{selectedLevel?.worldName ?? "CAMPAIGN"}</small>
          <strong>{selectedLevel ? levelTitleLabel(selectedLevel) : undefined}</strong>
        </div>
        <div className={styles.progressLevelPicker}>
          <button type="button" className={styles.progressLevelButton} aria-label="Previous level" disabled={!previousLevel} onClick={() => previousLevel && onSelectLevel(previousLevel.levelId)}>‹</button>
          <div className={styles.progressWorlds} aria-label="Worlds">{worldPills}</div>
          <button type="button" className={styles.progressLevelButton} aria-label="Next level" disabled={!nextLevel} onClick={() => nextLevel && onSelectLevel(nextLevel.levelId)}>›</button>
        </div>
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
      </nav>
      {adminActions}
      {!onReorderLevel && showLocalAdminLink && adminHref && <a className={styles.adminLink} href={adminHref}>Admin <span aria-hidden="true">→</span></a>}
    </div>
    <LevelSelector open={open} levels={levels} worlds={worlds} worldId={world?.id ?? selectedWorld} activeLevel={selectedId} locale={locale} onWorldChange={setDisplayedWorld} onReorderLevel={onReorderLevel} onClose={() => { setOpen(false); modalTriggerRef.current?.focus(); }} onSelect={(id) => { setOpen(false); onSelectLevel(id); }} />
    {tooltip && createPortal(<div id={tooltipId} role="tooltip" className={styles.levelTooltip} style={{ left: tooltip.left, top: tooltip.top }}>
      <span className={`${styles.levelTypeIcon} ${tooltipResult ? styles.levelTypeCompleted : ""}`}><LevelTypeIcon kind={tooltip.level.kind} /></span>
      <div className={styles.levelTooltipCopy}>
        <strong>{levelTitleLabel(tooltip.level)}</strong>
        <span>{tooltip.level.shortDescription}</span>
        {tooltipDate && !Number.isNaN(tooltipDate.getTime()) && <small>Last attempted {tooltipDate.toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" })}</small>}
      </div>
      {tooltipResult && <div className={styles.levelTooltipScore}><strong>{tooltipResult.latestScore}%</strong><small>Completed</small></div>}
    </div>, document.body)}
  </section>;
}

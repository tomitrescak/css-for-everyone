"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./campaign.module.css";
import { readCampaignProgress, type CampaignProgress } from "./campaign-progress";
import { DEFAULT_WORLD_ID } from "./level-routes";
import { levelKindLabel, levelTitleLabel, type CampaignLevelSummary } from "./level-types";
import useBodyScrollLock from "./use-body-scroll-lock";

function LevelTypeIcon({ kind }: { kind: CampaignLevelSummary["kind"] }) {
  if (kind === "quiz") return <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" /><path d="M12.5 12a3.7 3.7 0 1 1 6.1 2.8c-1.4 1.2-2.6 1.7-2.6 3.7M16 23v.2" /></svg>;
  if (kind === "boss") return <svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="5" width="22" height="22" rx="2" /><path d="M10 10h12v12H10zM10 16h12M16 10v12" /></svg>;
  return <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="19" cy="6" r="3" /><path d="m15 12 5-1 4 5-4 2-3-3-3 5-5-1 4-6-4-2 2-4 6 2zM14 20l-4 6m9-5 4 6m-16-2 4 1m12 0 3 1" /></svg>;
}

function CompletedLevelIcon() {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="m7 16 6 6L25 9" /></svg>;
}

export default function LevelSelector({ open, levels, activeLevel, locale, onClose, onSelect }: {
  open: boolean;
  levels: CampaignLevelSummary[];
  activeLevel: string;
  locale: string;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [progress, setProgress] = useState<CampaignProgress>({});
  useBodyScrollLock(open);
  const activeWorldId = levels.find((level) => level.levelId === activeLevel)?.worldId ?? DEFAULT_WORLD_ID;
  const [expandedWorlds, setExpandedWorlds] = useState<Set<string>>(() => new Set([activeWorldId]));
  const searchTerm = query.trim().toLowerCase();
  const groups = useMemo(() => Array.from(levels.reduce((groupMap, level) => {
    const id = level.worldId ?? DEFAULT_WORLD_ID;
    const group = groupMap.get(id) ?? { id, name: level.worldName ?? (id === DEFAULT_WORLD_ID ? "Selectors" : id.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())), levels: [] as CampaignLevelSummary[] };
    group.levels.push(level);
    groupMap.set(id, group);
    return groupMap;
  }, new Map<string, { id: string; name: string; levels: CampaignLevelSummary[] }>()).values())
    .map((group) => ({ ...group, levels: group.levels.filter((level) => `${level.levelId} ${levelTitleLabel(level)} ${levelKindLabel(level.kind)} ${level.shortDescription} ${group.name}`.toLowerCase().includes(searchTerm)) }))
    .filter((group) => group.levels.length > 0), [levels, searchTerm]);

  useEffect(() => {
    if (!open) return;
    setProgress(readCampaignProgress(locale));
    setExpandedWorlds(new Set([activeWorldId]));
    setQuery("");
    const refresh = () => setProgress(readCampaignProgress(locale));
    window.addEventListener("gem-runner-progress", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("gem-runner-progress", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [activeWorldId, locale, open]);

  useEffect(() => {
    if (!searchTerm) return;
    setExpandedWorlds((current) => new Set([...current, ...groups.map((group) => group.id)]));
  }, [groups, searchTerm]);

  if (!open) return null;
  const completed = levels.filter((level) => progress[level.levelId]).length;

  return <div className={styles.modalBackdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className={styles.levelModal} role="dialog" aria-modal="true" aria-labelledby="level-modal-title">
      <header className={styles.modalHeader}><div><span>CAMPAIGN MAP</span><h2 id="level-modal-title">Choose a level</h2><small>{completed} of {levels.length} complete</small></div><button type="button" aria-label="Close level selector" onClick={onClose}>×</button></header>
      <label className={styles.modalSearch}><span>Search by level name, type, or lesson description</span><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try gravity, quiz, builder, portal…" /></label>
      <div className={styles.modalLevels}>
        {groups.map((group) => {
          const expanded = expandedWorlds.has(group.id);
          const worldDone = group.levels.filter((level) => progress[level.levelId]).length;
          return <section className={styles.levelWorldGroup} key={group.id}>
            <button type="button" className={styles.levelWorldHeader} aria-expanded={expanded} onClick={() => setExpandedWorlds((current) => { const next = new Set(current); if (next.has(group.id)) next.delete(group.id); else next.add(group.id); return next; })}>
              <span className={`${styles.worldChevron} ${expanded ? styles.worldChevronExpanded : ""}`} aria-hidden="true"><svg viewBox="0 0 20 20"><path d="m5 7.5 5 5 5-5" /></svg></span><strong>{group.name}</strong><small>{worldDone}/{group.levels.length} complete · {group.levels.length} {group.levels.length === 1 ? "level" : "levels"}</small>
            </button>
            {expanded && <div className={styles.worldLevelList}>{group.levels.map((level) => {
              const result = progress[level.levelId];
              return <button type="button" key={level.levelId} className={`${styles.modalLevel} ${activeLevel === level.levelId ? styles.modalLevelActive : ""}`} onClick={() => onSelect(level.levelId)}>
                <span className={`${styles.levelTypeIcon} ${result ? styles.levelTypeCompleted : styles[`levelType_${level.kind ?? "runner"}`]}`} role="img" aria-label={result ? "Level completed" : `${levelKindLabel(level.kind)} level`}>{result ? <CompletedLevelIcon /> : <LevelTypeIcon kind={level.kind} />}</span>
                <span className={styles.modalLevelCopy}><small>{level.levelId.toUpperCase()} · {levelKindLabel(level.kind).toUpperCase()}</small><strong>{levelTitleLabel(level)}</strong><span>{level.shortDescription}</span><em>{result ? `Best ${result.bestScore}% · Latest ${result.latestScore}% · ${result.attempts} ${result.attempts === 1 ? "attempt" : "attempts"}` : "Not completed yet"}</em></span>
                <i aria-hidden="true">{activeLevel === level.levelId ? "PLAYING" : "›"}</i>
              </button>;
            })}</div>}
          </section>;
        })}
        {!groups.length && <p className={styles.noMatches}>No levels match that search.</p>}
      </div>
      <footer className={styles.modalFooter}>Progress is saved on this device.</footer>
    </section>
  </div>;
}

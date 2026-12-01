"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import styles from "./campaign.module.css";
import { readCampaignProgress, type CampaignProgress } from "./campaign-progress";
import { DEFAULT_WORLD_ID } from "./level-routes";
import { moveLevel } from "./level-order";
import { levelKindLabel, levelTitleLabel, type CampaignLevelSummary } from "./level-types";
import useBodyScrollLock from "./use-body-scroll-lock";

export function LevelTypeIcon({ kind }: { kind: CampaignLevelSummary["kind"] }) {
  if (kind === "quiz") return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="m4 8 2 2 4-4m4 2h14M4 16l2 2 4-4m4 2h14M4 24l2 2 4-4m4 2h14" /></svg>;
  if (kind === "builder") return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="m11 9-6 7 6 7M21 9l6 7-6 7M19 6l-6 20" /></svg>;
  return <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="20" cy="5" r="2.5" /><path d="m13 11 4-2 3 3 4 1M13 11l-3 4-4 1m11-7-3 7 5 3 2 7m-7-10-3 5-5 3" /></svg>;
}

type LevelDrop = { worldId: string; levelId: string | null; position: "before" | "after" };

export default function LevelSelector({ open, levels, worlds, worldId, activeLevel, locale, onWorldChange, onReorderLevel, onClose, onSelect }: {
  open: boolean;
  levels: CampaignLevelSummary[];
  worlds: Array<{ id: string; name: string; levels: CampaignLevelSummary[] }>;
  worldId: string;
  activeLevel: string;
  locale: string;
  onWorldChange: (worldId: string) => void;
  onReorderLevel?: (sourceId: string, targetWorldId: string, targetId: string | null, position: "before" | "after") => Promise<void>;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [progress, setProgress] = useState<CampaignProgress>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [drop, setDrop] = useState<LevelDrop | null>(null);
  const [reordering, setReordering] = useState(false);
  const modalRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const currentLevelRef = useRef<HTMLButtonElement>(null);
  useBodyScrollLock(open);
  const activeWorldId = levels.find((level) => level.levelId === activeLevel)?.worldId ?? DEFAULT_WORLD_ID;
  const searchTerm = query.trim().toLowerCase();
  const group = worlds.find((item) => item.id === worldId);
  const filteredLevels = group?.levels.filter((level) => `${level.levelId} ${levelTitleLabel(level)} ${levelKindLabel(level.kind)} ${level.shortDescription} ${group.name}`.toLowerCase().includes(searchTerm)) ?? [];
  const previewLevels = useMemo(() => {
    if (!draggingId || !drop || draggingId === drop.levelId) return levels;
    const source = levels.find((level) => level.levelId === draggingId);
    if (!source || (source.worldId ?? DEFAULT_WORLD_ID) !== drop.worldId) return levels;
    return moveLevel(levels, draggingId, drop.worldId, drop.levelId, drop.position, DEFAULT_WORLD_ID);
  }, [levels, draggingId, drop]);

  useEffect(() => {
    if (!open) return;
    setProgress(readCampaignProgress(locale));
    setQuery("");
    setDraggingId(null);
    setDrop(null);
    const refresh = () => setProgress(readCampaignProgress(locale));
    window.addEventListener("gem-runner-progress", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("gem-runner-progress", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [locale, open]);

  useLayoutEffect(() => {
    if (!open || !listRef.current || searchTerm) return;
    const list = listRef.current;
    const target = worldId === activeWorldId ? currentLevelRef.current : null;
    list.scrollTop = target ? list.scrollTop + target.getBoundingClientRect().top - list.getBoundingClientRect().top - 60 : 0;
  }, [open, worldId, activeWorldId, activeLevel, searchTerm]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !modalRef.current) return;
      const focusable = Array.from(modalRef.current.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled), select:not(:disabled)"))
        .filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const finishDrop = (target: LevelDrop) => {
    const source = draggingId;
    setDraggingId(null);
    setDrop(null);
    if (!source || !onReorderLevel || source === target.levelId) return;
    setReordering(true);
    void onReorderLevel(source, target.worldId, target.levelId, target.position)
      .catch((error: unknown) => console.error("Could not reorder level.", error))
      .finally(() => setReordering(false));
  };

  if (!open) return null;
  const completed = levels.filter((level) => progress[level.levelId]).length;

  return <div className={styles.modalBackdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section ref={modalRef} className={styles.levelModal} role="dialog" aria-modal="true" aria-labelledby="level-modal-title">
      <header className={styles.modalHeader}><div><span>CAMPAIGN MAP</span><h2 id="level-modal-title">Choose a level</h2><small>{completed} of {levels.length} complete</small></div><button type="button" aria-label="Close level selector" onClick={onClose}>×</button></header>
      <label className={styles.modalWorldSelector}><span>World</span><select value={worldId} onChange={(event) => onWorldChange(event.target.value)}>{worlds.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label className={styles.modalSearch}><span>Search by level name, type, or lesson description</span><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try gravity, quiz, builder, portal…" /></label>
      {onReorderLevel && draggingId && <div className={styles.modalWorldDropTargets} aria-label="Drop a level to move it to another world">
        {worlds.filter((item) => item.id !== worldId).map((item) => <div key={item.id} className={drop?.worldId === item.id && !drop.levelId ? styles.modalWorldDropTarget : ""}
          onDragOver={(event) => { event.preventDefault(); setDrop({ worldId: item.id, levelId: null, position: "after" }); }}
          onDrop={(event) => { event.preventDefault(); finishDrop({ worldId: item.id, levelId: null, position: "after" }); }}
        >Drop in {item.name}</div>)}
      </div>}
      <div ref={listRef} className={styles.modalLevels}>
        {group && <div className={styles.worldLevelList}>{filteredLevels.map((level) => {
              const result = progress[level.levelId];
              const date = result ? new Date(result.completedAt) : null;
              const previewIndex = previewLevels.filter((item) => (item.worldId ?? DEFAULT_WORLD_ID) === group.id).findIndex((item) => item.levelId === level.levelId);
              return <button type="button" key={level.levelId} ref={activeLevel === level.levelId ? currentLevelRef : undefined} className={`${styles.modalLevel} ${result ? styles.modalLevelHasScore : ""} ${activeLevel === level.levelId ? styles.modalLevelActive : ""} ${draggingId === level.levelId ? styles.modalLevelDragging : ""}`} style={draggingId && previewIndex >= 0 ? { order: previewIndex } : undefined} aria-current={activeLevel === level.levelId ? "true" : undefined} onClick={() => onSelect(level.levelId)}
                draggable={!!onReorderLevel && !reordering}
                onDragStart={onReorderLevel ? (event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", level.levelId); setDraggingId(level.levelId); } : undefined}
                onDragEnd={() => { setDraggingId(null); setDrop(null); }}
                onDragOver={onReorderLevel && draggingId ? (event) => { event.preventDefault(); if (draggingId === level.levelId) return; const rect = event.currentTarget.getBoundingClientRect(); setDrop({ worldId: group.id, levelId: level.levelId, position: event.clientY < rect.top + rect.height / 2 ? "before" : "after" }); } : undefined}
                onDrop={onReorderLevel && draggingId ? (event) => { event.preventDefault(); const rect = event.currentTarget.getBoundingClientRect(); finishDrop(draggingId === level.levelId && drop ? drop : { worldId: group.id, levelId: level.levelId, position: event.clientY < rect.top + rect.height / 2 ? "before" : "after" }); } : undefined}
                onKeyDown={onReorderLevel ? (event) => {
                  if (!event.altKey || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key) || reordering) return;
                  event.preventDefault();
                  const worldLevels = levels.filter((item) => (item.worldId ?? DEFAULT_WORLD_ID) === group.id);
                  const before = event.key === "ArrowLeft" || event.key === "ArrowUp";
                  const index = worldLevels.findIndex((item) => item.levelId === level.levelId);
                  const target = worldLevels[index + (before ? -1 : 1)];
                  if (!target) return;
                  setReordering(true);
                  void onReorderLevel(level.levelId, group.id, target.levelId, before ? "before" : "after")
                    .catch((error: unknown) => console.error("Could not reorder level.", error))
                    .finally(() => setReordering(false));
                } : undefined}>
                <span className={`${styles.levelTypeIcon} ${result ? styles.levelTypeCompleted : ""}`} role="img" aria-label={`${levelKindLabel(level.kind)} level${result ? ", completed" : ""}`}><LevelTypeIcon kind={level.kind} /></span>
                <span className={styles.modalLevelCopy}><small>{level.levelId.toUpperCase()} · {levelKindLabel(level.kind).toUpperCase()}</small><strong>{levelTitleLabel(level)}</strong><span>{level.shortDescription}</span><em>{result ? `Best ${result.bestScore}% · Latest ${result.latestScore}% · ${result.attempts} ${result.attempts === 1 ? "attempt" : "attempts"}${date && !Number.isNaN(date.getTime()) ? ` · Last attempted ${date.toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" })}` : ""}` : "Not completed yet"}</em></span>
                {result ? <span className={styles.modalLevelScore} aria-hidden="true"><strong>{result.latestScore}%</strong>{activeLevel === level.levelId && <small>PLAYING</small>}</span> : <i aria-hidden="true">{activeLevel === level.levelId ? "PLAYING" : "›"}</i>}
              </button>;
            })}</div>}
        {!filteredLevels.length && <p className={styles.noMatches}>{searchTerm ? "No levels match that search." : "No levels in this world yet."}</p>}
      </div>
      <footer className={styles.modalFooter}>{onReorderLevel ? "Drag levels to reorder or move between worlds · Alt + arrow keys to reorder" : "Progress is saved on this device."}</footer>
    </section>
  </div>;
}

"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { measureLearnerBudget, scoreLearnerBudget } from "./game-rules";
import { bossDocument, captureBossImage, compareBossImages, createBossHeatmap } from "./boss-rendering";
import { levelTitleLabel, type CampaignLevel, type LevelCodeVersion } from "./level-types";
import styles from "./boss-level.module.css";
import { readCampaignSolution, readPlayerPreferences, recordLevelProgress, saveCampaignSolution } from "./campaign-progress";
import useBodyScrollLock from "./use-body-scroll-lock";
import { withContentVersion } from "./content-version";
import useDriverTour from "./use-driver-tour";
import type { DriveStep } from "driver.js";
import { MAXIMIZE_EVENT, readMaximized } from "./maximize-state";

const BOSS_TOUR_STEPS: DriveStep[] = [
  { element: '[data-tour="level-navigation"]', popover: { title: "Move through the campaign", description: "Use the previous and next arrows to move between levels." } },
  { element: '[data-tour="boss-intro"]', popover: { title: "Your blueprint challenge", description: "Recreate the design shown in the references. The instructions describe the task." } },
  { element: '[data-tour="builder-lesson"]', popover: { title: "Learn before building", description: "Use Tutorial for the lesson and Objective for the mission and hints." } },
  { element: '[data-tour="boss-blueprints"]', popover: { title: "Reference blueprints", description: "Study the provided design images. Each viewport tab shows a different screen size to reproduce." } },
  { element: '[data-tour="boss-budgets"]', popover: { title: "Track your code budget", description: "The HTML and CSS budgets show how much code you can spend on the solution." } },
  { element: '[data-tour="boss-editor"]', popover: { title: "Build the design", description: "Edit the HTML and CSS here. The preview updates as you work." } },
  { element: '[data-tour="boss-check"]', popover: { title: "Check your design", description: "Compare your design with every reference. Pixel match is weighted twice as much as the budget score." } },
  { element: '[data-tour="boss-preview"]', popover: { title: "Inspect the live preview", description: "Your current HTML and CSS render here at the selected viewport size." } },
];

const MonacoCode = dynamic(() => import("./monaco-code"), { ssr: false, loading: () => <div className={styles.editorLoading}>Loading Monaco…</div> });
const PresentationPreview = dynamic(() => import("./presentation-preview"), { ssr: false, loading: () => <div className={styles.editorLoading}>Loading lesson…</div> });

type ViewportScore = { width: number; height: number; score: number; referenceImage: string; actualImage: string; heatmapImage: string };
type BossResult = { visualScore: number; budgetScore: number | null; total: number; viewports: ViewportScore[] };
type ResultTab = "results" | "side-by-side" | "differences";

function codeDocument(source: LevelCodeVersion, width: number, height: number, contentVersion?: string | number) {
  return bossDocument(source, { width, height }, contentVersion);
}

export default function BossLevel({ level, locale = "en-US", nextLevel, onSelectLevel, playbackOnly = false, playbackSource, adminPreview = false, tourEnabled = true }: {
  level: CampaignLevel;
  locale?: string;
  nextLevel?: Pick<CampaignLevel, "levelId">;
  onSelectLevel: (id: string) => void;
  playbackOnly?: boolean;
  playbackSource?: LevelCodeVersion;
  adminPreview?: boolean;
  tourEnabled?: boolean;
}) {
  useDriverTour("boss", BOSS_TOUR_STEPS, tourEnabled && !playbackOnly);
  const [maximized, setMaximized] = useState(false);
  const boss = level.boss ?? { instructions: "Recreate the responsive blueprint using HTML and CSS within the budgets.", viewports: [], references: [] };
  const initialSource = playbackSource ?? level.initial;
  const [html, setHtml] = useState(initialSource.html);
  const [css, setCss] = useState(initialSource.css);
  const [editorTab, setEditorTab] = useState<"html" | "css">("html");
  const [lessonTab, setLessonTab] = useState<"tutorial" | "objective" | null>("tutorial");
  const [activeViewport, setActiveViewport] = useState(0);
  const [previewSource, setPreviewSource] = useState<LevelCodeVersion>(initialSource);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<BossResult | null>(null);
  const [comparisonImages, setComparisonImages] = useState<ViewportScore[] | null>(null);
  const [resultTab, setResultTab] = useState<ResultTab>("results");
  const [revealPosition, setRevealPosition] = useState(50);
  useBodyScrollLock(result !== null);
  useEffect(() => {
    setLessonTab(readPlayerPreferences(locale)?.showTutorials === false ? "objective" : "tutorial");
  }, [level.levelId, locale]);
  useEffect(() => {
    const sync = () => setMaximized(readMaximized());
    sync();
    window.addEventListener(MAXIMIZE_EVENT, sync);
    return () => window.removeEventListener(MAXIMIZE_EVENT, sync);
  }, []);
  const source = useMemo(() => ({ html, css }), [html, css]);
  const latestSourceRef = useRef(source);
  latestSourceRef.current = source;
  const usage = useMemo(() => measureLearnerBudget(level, source), [level, source]);
  const hasBudget = usage.html !== null || usage.css !== null;
  const scoreFormula = hasBudget ? "Final score = (pixel match × 2 + budget score) ÷ 3" : "Final score = pixel match";
  const references = boss.references.map((reference) => ({ ...reference, image: withContentVersion(reference.image, level.contentVersion) }));
  const currentReference = references[Math.min(activeViewport, Math.max(0, references.length - 1))];
  const updateSolution = (value: string) => {
    const solution = {
      html: editorTab === "html" ? value : html,
      css: editorTab === "css" ? value : css,
    };
    if (editorTab === "html") setHtml(value);
    else setCss(value);
    if (playbackOnly || adminPreview) return;
    saveCampaignSolution(locale, level.levelId, solution);
  };

  useEffect(() => {
    if (playbackOnly) {
      setHtml(initialSource.html);
      setCss(initialSource.css);
      setPreviewSource(initialSource);
      return;
    }
    const timeout = window.setTimeout(() => setPreviewSource(source), 300);
    return () => window.clearTimeout(timeout);
  }, [initialSource, playbackOnly, source]);

  useEffect(() => {
    const savedSolution = playbackOnly || adminPreview ? undefined : readCampaignSolution(locale, level.levelId);
    const initialCode = playbackSource ?? savedSolution ?? level.initial;
    setHtml(initialCode.html);
    setCss(initialCode.css);
    setPreviewSource(initialCode);
    setResult(null);
    setComparisonImages(null);
    setActiveViewport(0);
  }, [level.levelId, level.initial.html, level.initial.css, locale, playbackOnly, playbackSource, adminPreview]);

  useEffect(() => {
    setResult(null);
    setComparisonImages(null);
  }, [html, css]);

  const checkDesign = async () => {
    if (!references.length) { setError("This builder level has no reference images yet. Ask the level author to generate them."); return; }
    setChecking(true);
    setError("");
    try {
      // Capture the editor state at click time, rather than the debounced preview state.
      const checkedSource = { ...latestSourceRef.current };
      const budget = scoreLearnerBudget(measureLearnerBudget(level, checkedSource));
      const viewportResults = await Promise.all(references.map(async (reference) => {
        const actual = await captureBossImage(checkedSource, reference, level.contentVersion);
        const [score, heatmapImage] = await Promise.all([
          compareBossImages(reference.image, actual),
          createBossHeatmap(reference.image, actual),
        ]);
        return { width: reference.width, height: reference.height, score, referenceImage: reference.image, actualImage: actual, heatmapImage };
      }));
      const visual = viewportResults.reduce((sum, item) => sum + item.score, 0) / viewportResults.length;
      setComparisonImages(viewportResults);
      const total = Math.round(budget === null ? visual : (visual * 2 + budget) / 3);
      setResult({ visualScore: visual, budgetScore: budget, total, viewports: viewportResults });
      setResultTab("results");
      if (!playbackOnly) recordLevelProgress(locale, level.levelId, total);
      setRevealPosition(50);
    } catch (checkError) {
      setError(checkError instanceof Error ? checkError.message : "Could not compare the preview with its blueprint.");
    } finally {
      setChecking(false);
    }
  };

  const selectedViewport = references.length ? references[Math.min(activeViewport, references.length - 1)] : boss.viewports[0] ?? { width: 1280, height: 800 };
  const previewScale = Math.min(1, 780 / selectedViewport.width, 440 / selectedViewport.height);
  const comparison = comparisonImages?.[Math.min(activeViewport, comparisonImages.length - 1)];

  if (playbackOnly) return <main className={styles.bossPreviewOnly}>
    <header><span>BUILDER LEVEL SOLUTION PREVIEW</span><strong>{levelTitleLabel(level)}</strong></header>
    <iframe title={`${levelTitleLabel(level)} solution preview`} sandbox="allow-same-origin" srcDoc={codeDocument(initialSource, 1280, 800, level.contentVersion)} />
  </main>;

  return <main className={`${styles.bossPage} ${maximized ? styles.bossPageMaximized : ""}`}>
    <section className={styles.bossIntro} data-tour="boss-intro">
      <div><span className={styles.bossEyebrow}>BUILDER LEVEL</span><h1>{levelTitleLabel(level)}</h1><p>{boss.instructions}</p></div>
      <div className={styles.bossBudgetSummary}>
        {(["html", "css"] as const).map((language) => {
          const entry = usage[language];
          return <span key={language}>{language.toUpperCase()} <strong className={entry && entry.spent > entry.budget ? styles.overBudget : ""}>{entry ? `${entry.spent} / ${entry.budget}` : "Read-only"}</strong></span>;
        })}
      </div>
    </section>

    <section className={styles.bossWorkspace}>
      <aside className={styles.blueprintPanel} data-tour="boss-blueprints">
        {(level.tutorialHtml || level.objectiveHtml) && <section className={styles.lessonPanel} data-tour="builder-lesson" aria-label="Builder lesson">
          <nav className={styles.lessonTabs} aria-label="Lesson and objective">
            {(["tutorial", "objective"] as const).map((tab) => <button key={tab} type="button" aria-pressed={lessonTab === tab} onClick={() => setLessonTab(lessonTab === tab ? null : tab)}>{tab === "tutorial" ? "Tutorial" : "Objective"}</button>)}
          </nav>
          {lessonTab && <PresentationPreview key={lessonTab} source={lessonTab === "tutorial" ? level.tutorialHtml : level.objectiveHtml} format={level.slideFormat} delay={0} contentVersion={level.contentVersion} />}
        </section>}
        <div className={styles.panelHeading}><div><span>REFERENCE</span><h2>Blueprints</h2></div><small>{references.length} viewport{references.length === 1 ? "" : "s"}</small></div>
        {references.length ? <>
          <div className={styles.blueprintTabs} role="tablist" aria-label="Reference viewport sizes">
            {references.map((reference, index) => <button key={`${reference.width}x${reference.height}-${index}`} type="button" role="tab" aria-selected={activeViewport === index} className={activeViewport === index ? styles.blueprintTabActive : ""} onClick={() => setActiveViewport(index)}>{reference.width} × {reference.height}</button>)}
          </div>
          {currentReference && <figure className={styles.blueprintFigure}>
            <img src={currentReference.image} alt={`${levelTitleLabel(level)} blueprint at ${currentReference.width} by ${currentReference.height} pixels`} />
            <figcaption>Reference · {currentReference.width} × {currentReference.height}</figcaption>
          </figure>}
        </> : <div className={styles.noBlueprint}>The author has not generated reference images for this level yet.</div>}
        {hasBudget && <section className={styles.bossBudgetCards} aria-label="Available code budgets" data-tour="boss-budgets">
          {(["html", "css"] as const).map((language) => {
            const entry = usage[language];
            if (!entry) return null;
            const { spent, budget } = entry;
            return <div key={language}><span>{language.toUpperCase()} budget</span><strong className={spent > budget ? styles.overBudget : ""}>{spent} / {budget}</strong><i><b style={{ width: `${budget > 0 ? Math.min(100, spent / budget * 100) : spent > 0 ? 100 : 0}%` }} /></i></div>;
          })}
        </section>}
      </aside>

      <section className={styles.editorPanel} data-tour="boss-editor">
        <div className={styles.editorHeader}><div><span>YOUR SOLUTION</span><h2>Build the design</h2></div><div className={styles.editorTabs} role="tablist" aria-label="Edit HTML or CSS"><button type="button" role="tab" aria-selected={editorTab === "html"} className={editorTab === "html" ? styles.editorTabActive : ""} onClick={() => setEditorTab("html")}>HTML</button><button type="button" role="tab" aria-selected={editorTab === "css"} className={editorTab === "css" ? styles.editorTabActive : ""} onClick={() => setEditorTab("css")}>CSS</button></div></div>
        <div className={styles.editorBudgetLine}>{(["html", "css"] as const).map((language) => {
          const entry = usage[language];
          return <span key={language}>{language.toUpperCase()} <b>{entry ? `${entry.spent} / ${entry.budget}` : "Read-only"}</b></span>;
        })}</div>
        {(editorTab === "html" ? level.restrictions.readonlyHtml : level.restrictions.readonlyCss) && <p className={styles.readOnlyNotice} role="status">{editorTab.toUpperCase()} is read-only for this level.</p>}
        <div className={styles.editorSurface}><MonacoCode language={editorTab} value={editorTab === "html" ? html : css} onChange={updateSolution} readOnly={checking || (editorTab === "html" ? level.restrictions.readonlyHtml === true : level.restrictions.readonlyCss === true)} /></div>
        <div className={styles.checkRow} data-tour="boss-check"><p>{hasBudget ? "Visual match is worth 2×; budget score is worth 1×." : "Only visual match counts; both editors are read-only."}</p><button type="button" onClick={checkDesign} disabled={checking || !references.length}>{checking ? "Comparing…" : "Check design"}</button></div>
        {error && <p className={styles.bossError} role="alert">{error}</p>}
        <div className={styles.previewHeading}><div><span>LIVE PREVIEW</span><strong>{selectedViewport.width} × {selectedViewport.height}</strong></div></div>
        <div className={styles.livePreviewScroll} data-tour="boss-preview">
          <div className={styles.livePreviewStage} style={{ width: `${selectedViewport.width * previewScale}px`, height: `${selectedViewport.height * previewScale}px` }}>
            <iframe title="Your responsive design preview" sandbox="allow-same-origin" srcDoc={codeDocument(previewSource, selectedViewport.width, selectedViewport.height, level.contentVersion)} style={{ width: `${selectedViewport.width}px`, height: `${selectedViewport.height}px`, transform: `scale(${previewScale})` }} />
          </div>
        </div>
      </section>
    </section>

    {result && <div className={styles.bossResultBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setResult(null); }}>
      <section className={styles.bossResult} role="dialog" aria-modal="true" aria-labelledby="boss-result-title">
        <header className={styles.resultHeading}><div><span className={styles.bossEyebrow}>CHALLENGE SCORED</span><h2 id="boss-result-title">{result.visualScore > 95 ? "Blueprint mastered!" : "Design score"}</h2></div><button type="button" className={styles.resultClose} aria-label="Close results" onClick={() => setResult(null)}>×</button></header>
        <nav className={styles.resultTabs} role="tablist" aria-label="Design check results">
          <button type="button" role="tab" aria-selected={resultTab === "results"} onClick={() => setResultTab("results")}>Results</button>
          <button type="button" role="tab" aria-selected={resultTab === "side-by-side"} onClick={() => setResultTab("side-by-side")}>Side-by-side</button>
          <button type="button" role="tab" aria-selected={resultTab === "differences"} onClick={() => setResultTab("differences")}>Highlight Differences</button>
        </nav>
        {resultTab !== "results" && references.length > 1 && <div className={styles.resultViewportSelector}>
          <span>RESOLUTION</span>
          <nav className={styles.resultViewportTabs} role="tablist" aria-label="Comparison resolution">
            {references.map((reference, index) => <button key={`${reference.width}x${reference.height}-${index}`} type="button" role="tab" aria-selected={activeViewport === index} onClick={() => setActiveViewport(index)}>{reference.width} × {reference.height}</button>)}
          </nav>
        </div>}
        {resultTab === "results" ? <div className={styles.resultTabPanel} role="tabpanel" aria-label="Results">
          <strong className={styles.totalScore} data-tooltip={scoreFormula} aria-label={`Final score ${result.total} percent. ${scoreFormula}`} tabIndex={0}>{result.total}<small>%</small></strong>
          <div className={styles.resultMetrics}><article><span>Pixel match {result.budgetScore !== null && <b>×2</b>}</span><strong>{result.visualScore.toFixed(1)}%</strong></article>{result.budgetScore !== null && <article><span>Code budget <b>×1</b></span><strong>{result.budgetScore.toFixed(1)}%</strong></article>}</div>
          <div className={styles.viewportScores}>{result.viewports.map((item) => <span key={`${item.width}x${item.height}`}>{item.width} × {item.height}<b>{item.score.toFixed(1)}%</b></span>)}</div>
        </div> : comparison ? <ComparisonTab mode={resultTab} comparison={comparison} width={selectedViewport.width * previewScale} height={selectedViewport.height * previewScale} revealPosition={revealPosition} onRevealChange={setRevealPosition} viewportLabel={`${selectedViewport.width} × ${selectedViewport.height}`} /> : <p className={styles.noComparison}>Run a design check to create the comparison.</p>}
        <div className={styles.resultActions}><button type="button" onClick={() => setResult(null)}>Continue editing</button>{nextLevel && <button type="button" onClick={() => onSelectLevel(nextLevel.levelId)}>Next level →</button>}</div>
      </section>
    </div>}
  </main>;
}

function ComparisonTab({ mode, comparison, width, height, revealPosition, onRevealChange, viewportLabel }: {
  mode: Exclude<ResultTab, "results">;
  comparison: ViewportScore;
  width: number;
  height: number;
  revealPosition: number;
  onRevealChange: (position: number) => void;
  viewportLabel: string;
}) {
  const differences = mode === "differences";
  return <section className={styles.resultComparison} role="tabpanel" aria-label={differences ? "Highlighted differences" : "Side-by-side comparison"}>
    <div className={styles.resultComparisonHeading}><strong>{differences ? "Pixel differences" : "Reveal comparison"}</strong><span>{viewportLabel}</span></div>
    <div className={styles.comparisonViewport}>
      <div className={`${styles.comparisonStage} ${differences ? styles.comparisonHeatmap : ""}`} style={{ width: `${width}px`, height: `${height}px` }}>
        <img className={styles.comparisonImage} src={comparison.referenceImage} alt="Reference design" />
        {differences
          ? <img className={`${styles.comparisonImage} ${styles.heatmapImage}`} src={comparison.heatmapImage} alt="Transparent pixel difference heatmap over the reference" />
          : <>
            <img className={`${styles.comparisonImage} ${styles.submissionImage}`} src={comparison.actualImage} alt="Your design overlay" style={{ clipPath: `inset(0 0 0 ${revealPosition}%)` }} />
            <div className={styles.comparisonDivider} style={{ left: `${revealPosition}%` }} aria-hidden="true"><span>↔</span></div>
            <input className={styles.comparisonRange} type="range" min="0" max="100" value={revealPosition} aria-label="Reveal your design over the reference" onChange={(event) => onRevealChange(Number(event.target.value))} />
          </>}
        <span className={`${styles.compareLabel} ${styles.referenceLabel}`}>REFERENCE</span>
        <span className={`${styles.compareLabel} ${styles.submissionLabel}`}>{differences ? "DIFFERENCES" : "YOUR DESIGN"}</span>
      </div>
    </div>
    <p className={styles.comparisonHint}>{differences ? "Matching pixels are transparent; highlighted pixels show visual differences." : "Move the handle left or right to reveal your design over the reference."}</p>
  </section>;
}

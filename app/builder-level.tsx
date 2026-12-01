"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";
import { findRestrictionViolations, measureLearnerBudget, scoreLearnerBudget } from "./game-rules";
import { builderDocument, builderMarquee, builderPreviewPoint, builderSnapPoint, captureBuilderCanvas, captureBuilderImage, compareBuilderImages, createBuilderHeatmap, createBuilderMask, builderBoxModelRings, type BuilderEdges, type BuilderPoint, type BuilderRect, type BuilderViewportSize } from "./builder-rendering";
import { levelTitleLabel, type CampaignLevel, type LevelCodeVersion } from "./level-types";
import styles from "./builder-level.module.css";
import runnerStyles from "./campaign.module.css";
import { readCampaignSolution, readPlayerPreferences, recordLevelProgress, saveCampaignSolution } from "./campaign-progress";
import useBodyScrollLock from "./use-body-scroll-lock";
import { withBuilderAssetVersion } from "./content-version";
import useDriverTour from "./use-driver-tour";
import type { DriveStep } from "driver.js";
import { MAXIMIZE_EVENT, readMaximized } from "./maximize-state";

function tourClick(selector: string, pressed?: boolean) {
  const button = document.querySelector<HTMLButtonElement>(selector);
  if (button && !button.disabled && (pressed === undefined || (button.getAttribute("aria-pressed") === "true") !== pressed)) button.click();
}

function tourDemo(action: () => void): NonNullable<DriveStep["popover"]>["onPopoverRender"] {
  return (_popover, { driver }) => {
    action();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (driver.isActive()) driver.refresh();
    }));
  };
}

function tourShowBoth() {
  tourClick('[data-tour="builder-blueprints"] button', true);
  tourClick('[data-tour="builder-preview-pin"]', true);
}

const BUILDER_TOUR_STEPS: DriveStep[] = [
  { element: '[data-tour="level-navigation"]', popover: { title: "Move through the campaign", description: "Use the previous and next arrows to move between levels." } },
  { element: '[data-tour="builder-lesson"]', popover: { title: "Learn before building", description: "Tutorial explains the concepts; Objective contains your mission and hints.", onPopoverRender: tourDemo(() => tourClick('[data-tour="builder-tutorial"] button', true)) } },
  { element: '[data-tour="builder-objective"]', popover: { title: "Your objective", description: "We've opened the objectives. Use these instructions and hints to guide your work.", onPopoverRender: tourDemo(() => tourClick('[data-tour="builder-objective"] button', true)) } },
  { element: '[data-tour="builder-blueprints"]', popover: { title: "Reference blueprint", description: "We've opened the reference. Choose a viewport size to see the design you are recreating.", onPopoverRender: tourDemo(() => { tourClick('[data-tour="builder-preview-pin"]', false); tourClick('[data-tour="builder-blueprints"] button', true); }) } },
  { element: '[data-tour="builder-lesson"]', popover: { title: "Pin the live preview", description: "Live preview is now pinned in its own middle pane beside the reference. Drag the separators to resize the panes.", onPopoverRender: tourDemo(tourShowBoth) } },
  { element: '[data-tour="builder-inspector"]', popover: { title: "Shared inspection tools", description: "This toolbar controls the reference and preview together, so you can inspect both at the same scale.", onPopoverRender: tourDemo(tourShowBoth) } },
  { element: '[data-tour="builder-grid"]', popover: { title: "Grid and measurements", description: "We've enabled a 10px grid on both views. Choose another size or Off. Drag a marquee to measure; it snaps to the grid. Click to dismiss it.", onPopoverRender: tourDemo(() => { tourShowBoth(); tourClick('[data-tour="builder-grid"] button[data-grid-size="10"]', true); }) } },
  { element: '[data-tour="builder-zoom"]', popover: { title: "Zoom together", description: "We've zoomed in on both views. Use + or − to adjust, the percentage to reset, and scroll either pane to move both.", onPopoverRender: tourDemo(() => { tourShowBoth(); tourClick('[data-tour="builder-zoom-reset"]'); tourClick('[data-tour="builder-zoom-in"]'); }) } },
  { element: '[data-tour="builder-zoom"]', popover: { title: "Return to fit", description: "We've clicked − to zoom back out. Click the percentage to reset to the fitted size at any time.", onPopoverRender: tourDemo(() => { tourShowBoth(); tourClick('[data-tour="builder-zoom-out"]'); }) } },
  { element: '[data-tour="builder-overlays"]', popover: { title: "Split Compare", description: "We've enabled Split Compare on the live preview. Drag its handle to reveal the reference and your design.", onPopoverRender: tourDemo(() => { tourShowBoth(); tourClick('[data-tour="builder-grid"] button[data-grid-size="0"]', true); tourClick('[data-tour="builder-box"]', false); tourClick('[data-tour="builder-split"]', true); }) } },
  { element: '[data-tour="builder-overlays"]', popover: { title: "Diff Compare", description: "We've switched to Diff Compare. Red highlights show differing pixels in the scored area of the live preview.", onPopoverRender: tourDemo(() => { tourShowBoth(); tourClick('[data-tour="builder-box"]', false); tourClick('[data-tour="builder-diff"]', true); }) } },
  { element: '[data-tour="builder-overlays"]', popover: { title: "Box model", description: "We've enabled the box model: orange shows margins and pink shows padding. The reference shows the solution's layout; your CSS may produce the same image with different spacing.", onPopoverRender: tourDemo(() => { tourShowBoth(); tourClick('[data-tour="builder-diff"]', false); tourClick('[data-tour="builder-split"]', false); tourClick('[data-tour="builder-box"]', true); }) } },
  { element: '[data-tour="builder-inspector"]', popover: { title: "Inspect colors", description: "Hover over either design for its hex color; click to copy it. Drag to measure and click again to hide the marquee.", onPopoverRender: tourDemo(tourShowBoth) } },
  { element: '[data-tour="builder-lesson"]', popover: { title: "Unpin the preview", description: "We've unpinned Live preview: it returns to the lesson tabs. Pin it again whenever you want the side-by-side layout.", onPopoverRender: tourDemo(() => tourClick('[data-tour="builder-preview-pin"]', false)) } },
  { element: '[data-tour="builder-preview"]', popover: { title: "Use the preview tab", description: "With the preview unpinned, select its tab to see your work in the lesson pane.", onPopoverRender: tourDemo(() => tourClick('[data-tour="builder-preview"] > button:first-child', true)) } },
  { element: '[data-tour="builder-budgets"]', popover: { title: "HTML and CSS tabs", description: "Select a tab to edit that source. The indicators show the code budget; a read-only tab cannot be edited.", onPopoverRender: tourDemo(() => tourClick('[data-tour="builder-css-pin"]', false)) } },
  { element: '[data-tour="builder-budgets"]', popover: { title: "Pin the code editors", description: "We've pinned CSS beside HTML. Use the pin again to return to a single editor.", onPopoverRender: tourDemo(() => tourClick('[data-tour="builder-css-pin"]', true)) } },
  { element: '[data-tour="builder-budgets"]', popover: { title: "Unpin the code editors", description: "We've unpinned CSS. Switch between HTML and CSS using the tabs.", onPopoverRender: tourDemo(() => tourClick('[data-tour="builder-css-pin"]', false)) } },
  { element: '[data-tour="builder-editor"]', popover: { title: "Build the design", description: "Edit the source here. The live preview updates as you work." } },
  { element: '[data-tour="builder-check"]', popover: { title: "Check your design", description: "When you're ready, check your design against every reference. Pixel match is weighted twice as much as the budget score. The tour won't submit your work." } },
];
const BUILDER_TOUR_NO_REFERENCE_STEPS = BUILDER_TOUR_STEPS.filter((step) =>
  step.popover?.title !== "Split Compare" && step.popover?.title !== "Diff Compare",
);

type BuilderTourControls = { start: () => void; end: () => void };
const RestrictedCodeEditor = dynamic(() => import("./restricted-code-editor"), { ssr: false, loading: () => <div className={styles.editorLoading}>Loading Monaco…</div> });
const PresentationPreview = dynamic(() => import("./presentation-preview"), { ssr: false, loading: () => <div className={styles.editorLoading}>Loading lesson…</div> });

type ViewportScore = { width: number; height: number; score: number; referenceImage: string; actualImage: string; heatmapImage: string };
type BuilderResult = { visualScore: number; budgetScore: number | null; total: number; viewports: ViewportScore[] };
type ResultTab = "results" | "side-by-side";
type LessonTab = "tutorial" | "objective" | "blueprints" | "preview";

const splitStorage = typeof window === "undefined"
  ? { getItem: () => null, setItem: () => undefined }
  : window.localStorage;

function codeDocument(source: LevelCodeVersion, width: number, height: number, contentVersion?: string | number) {
  return builderDocument(source, { width, height }, contentVersion);
}

export default function BuilderLevel({ level, locale = "en-US", nextLevel, onSelectLevel, playbackOnly = false, playbackSource, playbackSolution = false, adminPreview = false, tourEnabled = true }: {
  level: CampaignLevel;
  locale?: string;
  nextLevel?: Pick<CampaignLevel, "levelId">;
  onSelectLevel: (id: string) => void;
  playbackOnly?: boolean;
  playbackSource?: LevelCodeVersion;
  playbackSolution?: boolean;
  adminPreview?: boolean;
  tourEnabled?: boolean;
}) {
  const workspaceTourRef = useRef<BuilderTourControls | null>(null);
  const editorTourSnapshot = useRef<{ pinned: boolean; tab: "html" | "css"; storedPin: string | null } | null>(null);
  const [maximized, setMaximized] = useState(false);
  const builder = level.builder ?? { instructions: "Recreate the responsive blueprint using HTML and CSS within the budgets.", viewports: [], references: [] };
  const initialSource = playbackSource ?? level.initial;
  const [html, setHtml] = useState(initialSource.html);
  const [css, setCss] = useState(initialSource.css);
  const [editorTab, setEditorTab] = useState<"html" | "css">("html");
  const [cssPinned, setCssPinned] = useState(false);
  useDriverTour("builder", level.builder?.references.length ? BUILDER_TOUR_STEPS : BUILDER_TOUR_NO_REFERENCE_STEPS, tourEnabled && !playbackOnly, undefined, {
    onStart: () => {
      editorTourSnapshot.current = { pinned: cssPinned, tab: editorTab, storedPin: window.localStorage.getItem("gem-player-css-pinned") };
      workspaceTourRef.current?.start();
    },
    onEnd: () => {
      const saved = editorTourSnapshot.current;
      editorTourSnapshot.current = null;
      workspaceTourRef.current?.end();
      if (!saved) return;
      setCssPinned(saved.pinned);
      setEditorTab(saved.tab);
      if (saved.storedPin === null) window.localStorage.removeItem("gem-player-css-pinned");
      else window.localStorage.setItem("gem-player-css-pinned", saved.storedPin);
    },
  });
  const [activeViewport, setActiveViewport] = useState(0);
  const [previewSource, setPreviewSource] = useState<LevelCodeVersion>(initialSource);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<BuilderResult | null>(null);
  const [comparisonImages, setComparisonImages] = useState<ViewportScore[] | null>(null);
  const [resultTab, setResultTab] = useState<ResultTab>("results");
  const [revealPosition, setRevealPosition] = useState(50);
  useBodyScrollLock(result !== null);
  useEffect(() => {
    const sync = () => setMaximized(readMaximized());
    sync();
    setCssPinned(window.localStorage.getItem("gem-player-css-pinned") === "1");
    window.addEventListener(MAXIMIZE_EVENT, sync);
    return () => {
      window.removeEventListener(MAXIMIZE_EVENT, sync);
    };
  }, []);
  const source = useMemo(() => ({ html, css }), [html, css]);
  const latestSourceRef = useRef(source);
  latestSourceRef.current = source;
  const usage = useMemo(() => measureLearnerBudget(level, source), [level, source]);
  const hasBudget = usage.html !== null || usage.css !== null;
  const scoreFormula = hasBudget ? "Final score = (pixel match × 2 + budget score) ÷ 3" : "Final score = pixel match";
  const references = builder.references.map((reference) => ({ ...reference, image: withBuilderAssetVersion(reference.image, level.contentVersion) }));
  const updateSolution = (language: "html" | "css", value: string) => {
    const solution = {
      html: language === "html" ? value : html,
      css: language === "css" ? value : css,
    };
    if (language === "html") setHtml(value);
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
    setError("");
  }, [html, css]);

  const checkDesign = async () => {
    const violations = findRestrictionViolations(level, latestSourceRef.current);
    if (violations.length) { setError(`This solution is not accepted. ${violations.join(" ")}`); return; }
    if (!references.length) { setError("This builder level has no reference images yet. Ask the level author to generate them."); return; }
    setChecking(true);
    setError("");
    try {
      // Capture the editor state at click time, rather than the debounced preview state.
      const checkedSource = { ...latestSourceRef.current };
      const budget = scoreLearnerBudget(measureLearnerBudget(level, checkedSource));
      const viewportResults = await Promise.all(references.map(async (reference) => {
        const actual = await captureBuilderImage(checkedSource, reference, level.contentVersion);
        let mask: string;
        if (reference.mask === undefined) {
          const [initial, solution] = await Promise.all([
            captureBuilderImage(level.initial, reference, level.contentVersion),
            captureBuilderImage(level.solution, reference, level.contentVersion),
          ]);
          mask = await createBuilderMask(initial, solution);
        } else {
          mask = withBuilderAssetVersion(reference.mask, level.contentVersion);
        }
        const [score, heatmapImage] = await Promise.all([
          compareBuilderImages(reference.image, actual, mask),
          createBuilderHeatmap(reference.image, actual, mask),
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

  const selectedViewport = references.length ? references[Math.min(activeViewport, references.length - 1)] : builder.viewports[0] ?? { width: 1280, height: 800 };
  const previewScale = Math.min(1, 780 / selectedViewport.width, 440 / selectedViewport.height);
  const comparison = comparisonImages?.[Math.min(activeViewport, comparisonImages.length - 1)];
  const toggleCssPin = () => setCssPinned((current) => {
    window.localStorage.setItem("gem-player-css-pinned", current ? "0" : "1");
    return !current;
  });
  const renderEditor = (language: "html" | "css") => {
    const readOnly = language === "html" ? level.restrictions.readonlyHtml === true : level.restrictions.readonlyCss === true;
    return <div className={styles.editorColumn}>
      {readOnly && <p className={styles.readOnlyNotice} role="status">{language.toUpperCase()} is read-only for this level.</p>}
      <div className={styles.editorSurface}><RestrictedCodeEditor restrictions={level.restrictions} key={`${level.levelId}-${language}`} path={`inmemory://builder/${level.levelId}/${language}.${language}`} language={language} value={language === "html" ? html : css} onChange={(value) => updateSolution(language, value)} readOnly={checking || readOnly} /></div>
    </div>;
  };

  if (playbackOnly) return <main className={styles.builderPreviewOnly}>
    <header><span>BUILDER LEVEL {playbackSolution ? "SOLUTION" : "INITIAL"} PREVIEW</span><strong>{levelTitleLabel(level)}</strong></header>
    <iframe title={`${levelTitleLabel(level)} ${playbackSolution ? "solution" : "initial"} preview`} sandbox="allow-same-origin" srcDoc={codeDocument(initialSource, 1280, 800, level.contentVersion)} />
  </main>;

  return <main className={`${styles.builderPage} ${maximized ? styles.builderPageMaximized : ""}`}>
    <BuilderWorkspace level={level} locale={locale} source={previewSource} activeViewport={activeViewport} onViewportChange={setActiveViewport} tourRef={workspaceTourRef} editor={
      <section className={`${runnerStyles.codePanel} ${styles.editorPanel}`} data-tour="builder-editor">
        <header className={runnerStyles.codeHeader}>
          <nav className={runnerStyles.codeTabs} aria-label="Level source" data-tour="builder-budgets">
            {(["html", "css"] as const).map((language) => {
              const entry = usage[language];
              const active = cssPinned || editorTab === language;
              return <span className={runnerStyles.budgetTabWrap} key={language}>
                <button type="button" className={`${runnerStyles.budgetTab} ${entry && entry.spent > entry.budget ? runnerStyles.budgetTabOver : ""}`} aria-label={`${language.toUpperCase()} tab${entry ? `, budget ${entry.spent} of ${entry.budget}` : ", read-only"}`} aria-pressed={active} onClick={() => setEditorTab(language)}>
                  <span className={runnerStyles.budgetTabLabels}><strong>{language.toUpperCase()}</strong><b>{entry ? `${entry.spent} / ${entry.budget}` : "Read-only"}</b></span>
                  {entry && <span className={runnerStyles.budgetTabTrack} aria-hidden="true"><i style={{ width: `${entry.budget > 0 ? Math.min(100, entry.spent / entry.budget * 100) : entry.spent > 0 ? 100 : 0}%` }} /></span>}
                </button>
                {language === "css" && <button type="button" data-tour="builder-css-pin" className={`${runnerStyles.tabPin} ${cssPinned ? runnerStyles.tabPinActive : ""}`} aria-label={cssPinned ? "Unpin CSS" : "Pin CSS beside the other tab"} aria-pressed={cssPinned} title={cssPinned ? "Unpin CSS" : "Pin CSS beside the other tab"} onClick={toggleCssPin}><PinIcon pinned={cssPinned} /></button>}
              </span>;
            })}
          </nav>
          <div className={runnerStyles.runControls} data-tour="builder-check"><button type="button" className={runnerStyles.runButton} onClick={checkDesign} disabled={checking || !references.length}>{checking ? "Comparing…" : "▶ Check design"}</button></div>
        </header>
        {cssPinned ? <Group className={runnerStyles.pinnedSplit} id="builder-code-split"><Panel id="builder-html" minSize="15%" defaultSize="50%" className={runnerStyles.pinnedPanel}>{renderEditor("html")}</Panel><Separator className={runnerStyles.pinnedHandle} /><Panel id="builder-css" minSize="15%" defaultSize="50%" className={runnerStyles.pinnedPanel}>{renderEditor("css")}</Panel></Group> : renderEditor(editorTab)}
        {(level.restrictions.allowedSelectors?.length || level.restrictions.allowedProperties?.length) ? <p className={styles.readOnlyNotice}>Allowed selectors: {level.restrictions.allowedSelectors?.join(", ") || "any"}. Allowed properties or values: {level.restrictions.allowedProperties?.join(", ") || "any"}. CSS at-rules and escapes, nested rules when selectors are limited, and styles or embedded documents in editable HTML are not allowed.</p> : null}
        {error ? <p className={styles.builderError} role="alert">{error}</p> : <div className={runnerStyles.gameMessage} role="status">{hasBudget ? "Visual match is worth 2×; budget score is worth 1×." : "Only visual match counts; both editors are read-only."}</div>}
      </section>
    } />

    {result && <div className={styles.builderResultBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setResult(null); }}>
      <section className={styles.builderResult} role="dialog" aria-modal="true" aria-labelledby="builder-result-title">
        <header className={styles.resultHeading}><div><span className={styles.builderEyebrow}>CHALLENGE SCORED</span><h2 id="builder-result-title">{result.visualScore > 95 ? "Blueprint mastered!" : "Design score"}</h2></div><button type="button" className={styles.resultClose} aria-label="Close results" onClick={() => setResult(null)}>×</button></header>
        <nav className={styles.resultTabs} role="tablist" aria-label="Design check results">
          <button type="button" role="tab" aria-selected={resultTab === "results"} onClick={() => setResultTab("results")}>Results</button>
          <button type="button" role="tab" aria-selected={resultTab === "side-by-side"} onClick={() => setResultTab("side-by-side")}>Side-by-side</button>
        </nav>
        {references.length > 1 && <div className={styles.resultViewportSelector}>
          <span>RESOLUTION</span>
          <nav className={styles.resultViewportTabs} role="tablist" aria-label="Comparison resolution">
            {references.map((reference, index) => <button key={`${reference.width}x${reference.height}-${index}`} type="button" role="tab" aria-selected={activeViewport === index} onClick={() => setActiveViewport(index)}>{reference.width} × {reference.height}</button>)}
          </nav>
        </div>}
        {resultTab === "results" ? <div className={styles.resultTabPanel} role="tabpanel" aria-label="Results">
          {comparison && <ComparisonTab mode="differences" comparison={comparison} width={selectedViewport.width * previewScale} height={selectedViewport.height * previewScale} revealPosition={revealPosition} onRevealChange={setRevealPosition} viewportLabel={`${selectedViewport.width} × ${selectedViewport.height}`} />}
          <div className={styles.resultScore}>
          <strong className={styles.totalScore} data-tooltip={scoreFormula} aria-label={`Final score ${result.total} percent. ${scoreFormula}`} tabIndex={0}>{result.total}<small>%</small></strong>
          <div className={styles.resultMetrics}><article><span>Pixel match {result.budgetScore !== null && <b>×2</b>}</span><strong>{result.visualScore.toFixed(1)}%</strong></article>{result.budgetScore !== null && <article><span>Code budget <b>×1</b></span><strong>{result.budgetScore.toFixed(1)}%</strong></article>}</div>
          <div className={styles.viewportScores}>{result.viewports.map((item) => <span key={`${item.width}x${item.height}`}>{item.width} × {item.height}<b>{item.score.toFixed(1)}%</b></span>)}</div>
          </div>
        </div> : comparison ? <ComparisonTab mode={resultTab} comparison={comparison} width={selectedViewport.width * previewScale} height={selectedViewport.height * previewScale} revealPosition={revealPosition} onRevealChange={setRevealPosition} viewportLabel={`${selectedViewport.width} × ${selectedViewport.height}`} /> : <p className={styles.noComparison}>Run a design check to create the comparison.</p>}
        <div className={styles.resultActions}><button type="button" onClick={() => setResult(null)}>Continue editing</button>{nextLevel && <button type="button" onClick={() => onSelectLevel(nextLevel.levelId)}>Next level →</button>}</div>
      </section>
    </div>}
  </main>;
}

export function BuilderWorkspace({ level, locale, source, activeViewport, onViewportChange, editor, admin = false, className = "", tourRef }: {
  level: CampaignLevel;
  locale: string;
  source: LevelCodeVersion;
  activeViewport: number;
  onViewportChange: (index: number) => void;
  editor: ReactNode;
  admin?: boolean;
  className?: string;
  tourRef?: RefObject<BuilderTourControls | null>;
}) {
  const [lessonTab, setLessonTab] = useState<LessonTab>(admin ? "preview" : "tutorial");
  const [previewPinned, setPreviewPinned] = useState(false);
  const [gridSize, setGridSize] = useState(0);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [compareMode, setCompareMode] = useState<BuilderCompareMode>("off");
  const [boxModel, setBoxModel] = useState(false);
  const tourSnapshot = useRef<{ lessonTab: LessonTab; previewPinned: boolean; gridSize: number; zoomIndex: number; compareMode: BuilderCompareMode; boxModel: boolean; storedPin: string | null } | null>(null);
  if (tourRef) tourRef.current = {
    start: () => {
      tourSnapshot.current = { lessonTab, previewPinned, gridSize, zoomIndex, compareMode, boxModel, storedPin: window.localStorage.getItem("gem-builder-preview-pinned") };
    },
    end: () => {
      const saved = tourSnapshot.current;
      tourSnapshot.current = null;
      if (!saved) return;
      setLessonTab(saved.lessonTab);
      setPreviewPinned(saved.previewPinned);
      setGridSize(saved.gridSize);
      setZoomIndex(saved.zoomIndex);
      setCompareMode(saved.compareMode);
      setBoxModel(saved.boxModel);
      if (saved.storedPin === null) window.localStorage.removeItem("gem-builder-preview-pinned");
      else window.localStorage.setItem("gem-builder-preview-pinned", saved.storedPin);
    },
  };
  const inspector = useBuilderInspector(gridSize);
  const zoomAnchorsRef = useRef<Map<HTMLElement, BuilderPoint> | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [pinnedSize, setPinnedSize] = useState({ width: 0, height: 0 });
  const [narrow, setNarrow] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef<HTMLDivElement>(null);
  const groupId = admin ? "admin-builder-split" : "builder-workbench-split";
  const lessonId = admin ? "builder-preview" : "builder-lesson";
  const editorId = admin ? "builder-editor" : "builder-code";
  const regularLayout = useDefaultLayout({ id: groupId, panelIds: [lessonId, editorId], storage: splitStorage, onlySaveAfterUserInteractions: true });
  const pinnedLayout = useDefaultLayout({ id: `${groupId}-pinned`, panelIds: [lessonId, "builder-live-preview", editorId], storage: splitStorage, onlySaveAfterUserInteractions: true });
  const layout = previewPinned ? pinnedLayout : regularLayout;
  const builder = level.builder;
  const references = (builder?.references ?? []).map((reference) => ({ ...reference, image: withBuilderAssetVersion(reference.image, level.contentVersion) }));
  const viewports = admin ? builder?.viewports ?? [] : references.length ? references : builder?.viewports ?? [];
  const selectedViewport = viewports[Math.min(activeViewport, Math.max(0, viewports.length - 1))] ?? { width: 1280, height: 800 };
  const currentReference = admin
    ? references.find((reference) => reference.width === selectedViewport.width && reference.height === selectedViewport.height)
    : references[Math.min(activeViewport, Math.max(0, references.length - 1))];
  const scaleFor = (size: { width: number; height: number }) => Math.min(
    (size.width - 24) / selectedViewport.width,
    (size.height - 24) / selectedViewport.height,
  );
  const zoom = builderZoomSteps[zoomIndex];
  const canvasFit = Math.max(0, Math.min(1, scaleFor(canvasSize), ...(previewPinned && lessonTab === "blueprints" ? [scaleFor(pinnedSize)] : [])));
  const previewFit = previewPinned && lessonTab !== "blueprints" ? Math.max(0, Math.min(1, scaleFor(pinnedSize))) : canvasFit;
  const canvasScale = canvasFit * zoom;
  const previewScale = previewFit * zoom;
  const changeZoom = (direction: -1 | 0 | 1) => {
    const anchors = new Map<HTMLElement, BuilderPoint>();
    for (const pane of document.querySelectorAll<HTMLElement>("[data-builder-zoom-pane]")) {
      anchors.set(pane, { x: (pane.scrollLeft + pane.clientWidth / 2) / pane.scrollWidth, y: (pane.scrollTop + pane.clientHeight / 2) / pane.scrollHeight });
    }
    zoomAnchorsRef.current = anchors;
    setZoomIndex((current) => direction ? Math.max(0, Math.min(builderZoomSteps.length - 1, current + direction)) : 0);
  };
  const previewVisible = previewPinned || lessonTab === "preview";
  const diffImage = useBuilderLiveDiff(level, source, currentReference, selectedViewport, compareMode === "diff" && previewVisible);
  useLayoutEffect(() => {
    const anchors = zoomAnchorsRef.current;
    zoomAnchorsRef.current = null;
    anchors?.forEach((anchor, pane) => {
      if (!pane.isConnected) return;
      pane.scrollLeft = anchor.x * pane.scrollWidth - pane.clientWidth / 2;
      pane.scrollTop = anchor.y * pane.scrollHeight - pane.clientHeight / 2;
    });
  }, [zoomIndex]);
  useEffect(() => {
    // Keep zoomed reference and preview panes looking at the same region.
    const following = new WeakSet<HTMLElement>();
    const sync = (event: Event) => {
      const source = event.target;
      if (!(source instanceof HTMLElement) || !source.hasAttribute("data-builder-zoom-pane")) return;
      if (following.delete(source)) return;
      const centerX = (source.scrollLeft + source.clientWidth / 2) / source.scrollWidth;
      const centerY = (source.scrollTop + source.clientHeight / 2) / source.scrollHeight;
      for (const pane of document.querySelectorAll<HTMLElement>("[data-builder-zoom-pane]")) {
        if (pane === source) continue;
        const left = Math.max(0, Math.min(pane.scrollWidth - pane.clientWidth, Math.round(centerX * pane.scrollWidth - pane.clientWidth / 2)));
        const top = Math.max(0, Math.min(pane.scrollHeight - pane.clientHeight, Math.round(centerY * pane.scrollHeight - pane.clientHeight / 2)));
        if (Math.abs(pane.scrollLeft - left) < 1 && Math.abs(pane.scrollTop - top) < 1) continue;
        following.add(pane);
        pane.scrollTo(left, top);
      }
    };
    document.addEventListener("scroll", sync, true);
    return () => document.removeEventListener("scroll", sync, true);
  }, []);
  useEffect(() => {
    setLessonTab(admin ? (window.localStorage.getItem("gem-builder-preview-pinned") === "1" ? "blueprints" : "preview") : readPlayerPreferences(locale)?.showTutorials === false ? "objective" : "tutorial");
  }, [admin, level.levelId, locale]);
  useEffect(() => {
    const pinned = window.localStorage.getItem("gem-builder-preview-pinned") === "1";
    setPreviewPinned(pinned);
    if (pinned) setLessonTab((current) => current === "preview" ? "blueprints" : current);
    const query = window.matchMedia("(max-width: 800px)");
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pinned = pinnedRef.current;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const size = { width: entry.contentRect.width, height: entry.contentRect.height };
        if (entry.target === canvas) setCanvasSize(size);
        else if (entry.target === pinned) setPinnedSize(size);
      }
    });
    observer.observe(canvas);
    if (pinned) observer.observe(pinned);
    return () => observer.disconnect();
  }, [previewPinned, lessonTab, Boolean(currentReference)]);
  const togglePreviewPin = () => {
    const next = !previewPinned;
    window.localStorage.setItem("gem-builder-preview-pinned", next ? "1" : "0");
    setPreviewPinned(next);
    if (next && lessonTab === "preview") setLessonTab("blueprints");
  };
  const viewportTabs = <nav className={styles.blueprintTabs} role="tablist" aria-label="Reference viewport sizes">
    {viewports.map((viewport, index) => <button key={`${viewport.width}x${viewport.height}-${index}`} type="button" role="tab" aria-selected={Math.min(activeViewport, viewports.length - 1) === index} className={Math.min(activeViewport, viewports.length - 1) === index ? styles.blueprintTabActive : ""} onClick={() => onViewportChange(index)}>{viewport.width} × {viewport.height}</button>)}
  </nav>;
  const previewTab = <span className={styles.lessonTabWrap} data-tour="builder-preview">
    <button type="button" aria-pressed={previewPinned || lessonTab === "preview"} onClick={() => { if (!previewPinned) setLessonTab("preview"); }}>Live preview</button>
    <button type="button" data-tour="builder-preview-pin" className={`${styles.previewPin} ${previewPinned ? styles.previewPinActive : ""}`} aria-label={previewPinned ? "Unpin live preview" : "Pin live preview beside the other tab"} aria-pressed={previewPinned} title={previewPinned ? "Unpin live preview" : "Pin live preview"} onClick={togglePreviewPin}><PinIcon pinned={previewPinned} /></button>
  </span>;
  const preview = (ref: RefObject<HTMLDivElement | null>) => <BuilderLivePreview
    source={source} viewport={selectedViewport} scale={previewScale} contentVersion={level.contentVersion}
    canvasRef={ref} inspector={inspector} gridSize={gridSize} referenceImage={currentReference?.image}
    compareMode={currentReference ? compareMode : "off"} diffImage={diffImage} boxModel={boxModel}
  />;
  const toolbar = <BuilderInspectorToolbar
    inspector={inspector} gridSize={gridSize} onGridSizeChange={setGridSize}
    scale={previewVisible ? previewScale : canvasScale} canZoomIn={zoomIndex < builderZoomSteps.length - 1} canZoomOut={zoomIndex > 0} onZoom={changeZoom}
    hasReference={Boolean(currentReference)} compareMode={compareMode} onCompareModeChange={setCompareMode}
    diffPending={compareMode === "diff" && previewVisible && Boolean(currentReference) && !diffImage}
    boxModel={boxModel} onBoxModelChange={setBoxModel}
  />;
  return <div className={`${styles.builderWorkspaceShell} ${className}`}>
  {toolbar}
  <Group className={styles.builderWorkspace} id={groupId} orientation={narrow ? "vertical" : "horizontal"} onLayoutChanged={layout.onLayoutChanged}>
    <Panel key="lesson" id={lessonId} minSize="20%" defaultSize={`${layout.defaultLayout?.[lessonId] ?? (previewPinned ? 33 : 50)}%`} className={styles.workspacePanel}>
    <section className={`${runnerStyles.learningPanel} ${styles.learningPanel}`} data-tour="builder-lesson" aria-label="Builder lesson">
    <nav className={runnerStyles.learningTabs} aria-label="Lesson and tools">
      {(["tutorial", "objective", "blueprints"] as const).map((tab) => <span className={styles.lessonTabWrap} key={tab} data-tour={tab === "blueprints" ? "builder-blueprints" : `builder-${tab}`}>
        <button type="button" aria-pressed={lessonTab === tab} onClick={() => setLessonTab(tab)}>{tab === "blueprints" ? "Reference" : tab === "tutorial" ? "Tutorial" : "Objective"}</button>
      </span>)}
      {!previewPinned && previewTab}
    </nav>
    {(lessonTab === "blueprints" || lessonTab === "preview") && viewportTabs}
    {!previewPinned && lessonTab === "preview" ? preview(canvasRef) : lessonTab === "blueprints" && currentReference ? <BuilderReferenceInspector
      image={currentReference.image} alt={`${levelTitleLabel(level)} blueprint at ${currentReference.width} by ${currentReference.height} pixels`}
      viewport={selectedViewport} scale={canvasScale} canvasRef={canvasRef} inspector={inspector} gridSize={gridSize}
      boxModel={boxModel} boxModelSource={level.solution} contentVersion={level.contentVersion}
    /> : <div className={styles.designCanvas} ref={canvasRef}>
      <div className={styles.designPane}>
        {lessonTab === "blueprints"
          ? <div className={styles.noBlueprint}>No reference image is available for this viewport yet.</div>
          : <div className={`${runnerStyles.presentationContent} ${styles.presentationContent}`}><PresentationPreview key={lessonTab} wide source={lessonTab === "tutorial" ? level.tutorialHtml : level.objectiveHtml} format={level.slideFormat} delay={0} contentVersion={level.contentVersion} /></div>}
      </div>
    </div>}
    </section>
    </Panel>
    {previewPinned && <Separator key="before-preview" className={styles.workspaceHandle} aria-label="Resize lesson and live preview panels" />}
    {previewPinned && <Panel key="preview" id="builder-live-preview" minSize="15%" defaultSize={`${layout.defaultLayout?.["builder-live-preview"] ?? 33}%`} className={styles.workspacePanel}>
      <section className={`${runnerStyles.learningPanel} ${styles.learningPanel}`} aria-label="Pinned live preview">
        <nav className={runnerStyles.learningTabs} aria-label="Live preview tab">{previewTab}</nav>
        {viewportTabs}
        {preview(pinnedRef)}
      </section>
    </Panel>}
    <Separator key="before-editor" className={styles.workspaceHandle} aria-label={previewPinned ? "Resize live preview and editor panels" : "Resize lesson and editor panels"} />
    <Panel key="editor" id={editorId} minSize="25%" defaultSize={`${layout.defaultLayout?.[editorId] ?? (previewPinned ? 34 : 50)}%`} className={styles.workspacePanel}>{editor}</Panel>
  </Group>
  </div>;
}

type BuilderCompareMode = "off" | "split" | "diff";

function useBuilderLiveDiff(level: CampaignLevel, source: LevelCodeVersion, reference: { image: string; mask?: string; width: number; height: number } | undefined, viewport: BuilderViewportSize, enabled: boolean) {
  const [diff, setDiff] = useState<{ referenceKey: string; image: string } | null>(null);
  const masksRef = useRef(new Map<string, Promise<string>>());
  const referenceImage = reference?.image;
  const referenceMask = reference?.mask;
  const { width, height } = viewport;
  const referenceKey = referenceImage ? `${referenceImage}|${width}x${height}` : "";
  useEffect(() => {
    if (!enabled || !referenceImage) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      const size = { width, height };
      let mask = masksRef.current.get(referenceKey);
      if (!mask) {
        mask = referenceMask !== undefined
          ? Promise.resolve(withBuilderAssetVersion(referenceMask, level.contentVersion))
          : Promise.all([captureBuilderImage(level.initial, size, level.contentVersion), captureBuilderImage(level.solution, size, level.contentVersion)]).then(([initial, solution]) => createBuilderMask(initial, solution));
        masksRef.current.set(referenceKey, mask);
      }
      void Promise.all([mask, captureBuilderImage(source, size, level.contentVersion)])
        .then(([maskImage, actual]) => createBuilderHeatmap(referenceImage, actual, maskImage))
        .then((image) => { if (!cancelled) setDiff({ referenceKey, image }); })
        .catch(() => { if (!cancelled) setDiff(null); });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled, referenceKey, referenceImage, referenceMask, width, height, source, level]);
  // Keep the last diff visible while the next one renders, unless the reference itself changed.
  return enabled && diff?.referenceKey === referenceKey ? diff.image : null;
}

const builderZoomSteps = [1, 1.5, 2, 3, 4, 6, 8];

type BuilderMarqueeBox = ReturnType<typeof builderMarquee>;
type BuilderInspectorSink = {
  setMarquee: (marquee: BuilderMarqueeBox | null) => void;
  setDragging: (dragging: boolean) => void;
  setColor: (color: string | null) => void;
  setStatus: (status: string) => void;
  gridSize: () => number;
};

// Pointer events inside the preview iframe never reach the parent document, so they are relayed.
const inspectorPointerDown = "builder-inspector-pointerdown";

function useBuilderInspector(gridSize: number) {
  const [marquee, setMarquee] = useState<BuilderMarqueeBox | null>(null);
  const [dragging, setDragging] = useState(false);
  const [color, setColor] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const gridRef = useRef(gridSize);
  const toolsRef = useRef<HTMLDivElement>(null);
  useEffect(() => { gridRef.current = gridSize; }, [gridSize]);
  useEffect(() => {
    if (!marquee) return;
    const hide = (event: PointerEvent) => {
      const target = event.target as Element;
      if (!toolsRef.current?.contains(target) && !target.closest?.("[data-inspector-keep]")) setMarquee(null);
    };
    const hideAll = () => setMarquee(null);
    document.addEventListener("pointerdown", hide, true);
    document.addEventListener(inspectorPointerDown, hideAll);
    return () => {
      document.removeEventListener("pointerdown", hide, true);
      document.removeEventListener(inspectorPointerDown, hideAll);
    };
  }, [marquee]);
  const sink = useMemo<BuilderInspectorSink>(() => ({ setMarquee, setDragging, setColor, setStatus, gridSize: () => gridRef.current }), []);
  const copyColor = useCallback((selected: string) => {
    if (!navigator.clipboard?.writeText) {
      setStatus("Clipboard access is unavailable in this browser.");
      return;
    }
    void navigator.clipboard.writeText(selected).then(
      () => setStatus(`Copied ${selected}.`),
      () => setStatus("Could not copy the color to the clipboard."),
    );
  }, []);
  return { marquee, dragging, color, status, sink, copyColor, toolsRef };
}

function sampleBuilderColor(context: CanvasRenderingContext2D, position: BuilderPoint, viewport: BuilderViewportSize) {
  const pixel = context.getImageData(Math.min(viewport.width - 1, Math.floor(position.x)), Math.min(viewport.height - 1, Math.floor(position.y)), 1, 1).data;
  return `#${Array.from(pixel.slice(0, 3), (channel) => channel.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

function createInspectorGesture(viewport: BuilderViewportSize, sink: BuilderInspectorSink, { sample, screenScale, click }: {
  sample: (position: BuilderPoint) => string | null;
  screenScale: () => number;
  click: (position: BuilderPoint, selected: string | null) => void;
}) {
  let gesture: { pointerId: number; start: BuilderPoint; dragged: boolean } | null = null;
  return {
    active: () => Boolean(gesture),
    down(pointerId: number, position: BuilderPoint) {
      if (gesture) return false;
      sink.setMarquee(null);
      gesture = { pointerId, start: position, dragged: false };
      return true;
    },
    move(pointerId: number, position: BuilderPoint) {
      if (!gesture) {
        sink.setColor(sample(position));
        return;
      }
      if (gesture.pointerId !== pointerId) return;
      if (!gesture.dragged && Math.hypot(position.x - gesture.start.x, position.y - gesture.start.y) * screenScale() >= 3) {
        gesture.dragged = true;
        sink.setDragging(true);
        sink.setColor(null);
        sink.setStatus("");
      }
      if (gesture.dragged) {
        const grid = sink.gridSize();
        sink.setMarquee(builderMarquee(builderSnapPoint(gesture.start, grid, viewport), builderSnapPoint(position, grid, viewport)));
      }
    },
    up(pointerId: number, position: BuilderPoint) {
      if (!gesture || gesture.pointerId !== pointerId) return;
      const dragged = gesture.dragged;
      gesture = null;
      sink.setDragging(false);
      if (dragged) return;
      const selected = sample(position);
      sink.setColor(selected);
      click(position, selected);
    },
    cancel() {
      gesture = null;
      sink.setDragging(false);
    },
    leave() {
      if (!gesture) sink.setColor(null);
    },
  };
}

function BuilderInspectorToolbar({ inspector, gridSize, onGridSizeChange, scale, canZoomIn, canZoomOut, onZoom, hasReference, compareMode, onCompareModeChange, diffPending, boxModel, onBoxModelChange }: {
  inspector: ReturnType<typeof useBuilderInspector>;
  gridSize: number;
  onGridSizeChange: (size: number) => void;
  scale: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoom: (direction: -1 | 0 | 1) => void;
  hasReference: boolean;
  compareMode: BuilderCompareMode;
  onCompareModeChange: (mode: BuilderCompareMode) => void;
  diffPending: boolean;
  boxModel: boolean;
  onBoxModelChange: (boxModel: boolean) => void;
}) {
  const { marquee, dragging, color, status, toolsRef } = inspector;
  const noReference = "No reference image for this viewport";
  const toggleCompare = (mode: BuilderCompareMode) => onCompareModeChange(compareMode === mode ? "off" : mode);
  return <div className={styles.previewTools} ref={toolsRef} role="toolbar" aria-label="Reference and live preview tools" data-tour="builder-inspector">
    <span className={styles.previewToolLabel}>GRID</span>
    <div className={styles.gridButtons} role="group" aria-label="Grid size" data-tour="builder-grid">
      {[0, 4, 5, 8, 10, 12, 16].map((size) => <button key={size} type="button" data-grid-size={size} aria-pressed={gridSize === size} onClick={() => onGridSizeChange(size)}>{size ? `${size}px` : "Off"}</button>)}
    </div>
    <span className={styles.previewToolLabel}>ZOOM</span>
    <div className={styles.gridButtons} role="group" aria-label="Zoom" data-tour="builder-zoom">
      <button type="button" data-tour="builder-zoom-out" aria-label="Zoom out" title="Zoom out" disabled={!canZoomOut} onClick={() => onZoom(-1)}>−</button>
      <button type="button" data-tour="builder-zoom-reset" className={styles.zoomLevel} aria-label={`Zoom ${Math.round(scale * 100)}%, reset to fit`} title="Reset to fit" disabled={!canZoomOut} onClick={() => onZoom(0)}>{Math.round(scale * 100)}%</button>
      <button type="button" data-tour="builder-zoom-in" aria-label="Zoom in" title="Zoom in" disabled={!canZoomIn} onClick={() => onZoom(1)}>+</button>
    </div>
    <span className={styles.previewToolLabel}>PREVIEW</span>
    <div className={styles.gridButtons} role="group" aria-label="Preview overlays" data-tour="builder-overlays">
      <button type="button" data-tour="builder-split" aria-pressed={hasReference && compareMode === "split"} disabled={!hasReference} title={hasReference ? "Drag a reveal handle between the reference and your design" : noReference} onClick={() => toggleCompare("split")}>Split Compare</button>
      <button type="button" data-tour="builder-diff" aria-pressed={hasReference && compareMode === "diff"} aria-busy={diffPending} disabled={!hasReference} title={hasReference ? "Highlight pixels that differ from the reference in red" : noReference} onClick={() => toggleCompare("diff")}><i className={styles.diffSwatch} aria-hidden="true" />Diff Compare</button>
      <button type="button" data-tour="builder-box" aria-pressed={boxModel} title="Highlight margins (orange) and paddings (pink)" onClick={() => onBoxModelChange(!boxModel)}><i className={styles.boxModelSwatch} aria-hidden="true" />Box model</button>
    </div>
    <div className={styles.readoutRow}>
      {marquee && <span className={styles.marqueeSize} aria-label="Marquee size">{marquee.width} × {marquee.height} px</span>}
      {!dragging && color && <span className={styles.colorReadout} aria-label="Color under pointer"><i style={{ backgroundColor: color }} />{color}</span>}
      <span className={styles.previewStatus} role="status" title={status}>{status}</span>
    </div>
  </div>;
}

function builderImagePixels(element: HTMLImageElement, viewport: BuilderViewportSize) {
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context?.drawImage(element, 0, 0, viewport.width, viewport.height);
  return context;
}

function paintBuilderBoxModel(canvas: HTMLCanvasElement, doc: Document, viewport: BuilderViewportSize, scale: number) {
  const ratio = (window.devicePixelRatio || 1) * scale;
  canvas.width = Math.max(1, Math.round(viewport.width * ratio));
  canvas.height = Math.max(1, Math.round(viewport.height * ratio));
  const context = canvas.getContext("2d");
  const view = doc.defaultView;
  if (!context || !view || !doc.body) return;
  // Each layer is painted opaque and composited once, so overlapping (collapsed) margins do not darken.
  const layers = { margin: document.createElement("canvas"), padding: document.createElement("canvas") };
  const layerContexts = Object.fromEntries(Object.entries(layers).map(([name, layer]) => {
    layer.width = canvas.width;
    layer.height = canvas.height;
    const layerContext = layer.getContext("2d");
    layerContext?.setTransform(ratio, 0, 0, ratio, 0, 0);
    return [name, layerContext];
  })) as Record<keyof typeof layers, CanvasRenderingContext2D | null>;
  const ring = ({ outer, inner }: { outer: BuilderRect; inner: BuilderRect }, layer: keyof typeof layers, fill: string) => {
    const target = layerContexts[layer];
    if (!target) return;
    target.beginPath();
    target.rect(outer.x, outer.y, outer.width, outer.height);
    target.rect(inner.x, inner.y, inner.width, inner.height);
    target.fillStyle = fill;
    target.fill("evenodd");
  };
  const edges = (style: CSSStyleDeclaration, prefix: string, suffix = ""): BuilderEdges => ({
    top: parseFloat(style.getPropertyValue(`${prefix}-top${suffix}`)) || 0,
    right: parseFloat(style.getPropertyValue(`${prefix}-right${suffix}`)) || 0,
    bottom: parseFloat(style.getPropertyValue(`${prefix}-bottom${suffix}`)) || 0,
    left: parseFloat(style.getPropertyValue(`${prefix}-left${suffix}`)) || 0,
  });
  for (const element of [doc.body, ...doc.body.querySelectorAll("*")]) {
    const style = view.getComputedStyle(element);
    if (style.display === "none" || style.display === "contents") continue;
    const box = element.getBoundingClientRect();
    if (!box.width && !box.height) continue;
    const rings = builderBoxModelRings(box, { margin: edges(style, "margin"), border: edges(style, "border", "-width"), padding: edges(style, "padding"), inline: style.display === "inline" });
    ring(rings.margin, "margin", "rgb(246, 166, 82)");
    ring(rings.padding, "padding", "rgb(255, 92, 205)");
  }
  context.globalAlpha = .55;
  context.drawImage(layers.margin, 0, 0);
  context.drawImage(layers.padding, 0, 0);
  context.globalAlpha = 1;
}

function BuilderInspectorOverlay({ gridSize, scale, marquee }: { gridSize: number; scale: number; marquee: BuilderMarqueeBox | null }) {
  return <>
    {gridSize > 0 && <div className={styles.previewGrid} aria-hidden="true" style={{ backgroundSize: `${gridSize * scale}px ${gridSize * scale}px` }} />}
    {marquee && <div className={styles.previewMarquee} aria-hidden="true" style={{ left: marquee.left * scale, top: marquee.top * scale, width: marquee.width * scale, height: marquee.height * scale }} />}
  </>;
}

function BuilderReferenceInspector({ image, alt, viewport: { width, height }, scale, canvasRef, inspector, gridSize, boxModel, boxModelSource, contentVersion }: {
  image: string;
  alt: string;
  viewport: BuilderViewportSize;
  scale: number;
  canvasRef: RefObject<HTMLDivElement | null>;
  inspector: ReturnType<typeof useBuilderInspector>;
  gridSize: number;
  boxModel: boolean;
  boxModelSource: LevelCodeVersion;
  contentVersion?: string | number;
}) {
  const viewport = useMemo(() => ({ width, height }), [width, height]);
  // The reference is a flat image, so its box model is measured from the solution it was rendered from.
  const boxCanvasRef = useRef<HTMLCanvasElement>(null);
  const boxFrameRef = useRef<HTMLIFrameElement>(null);
  const paintBoxModel = useCallback(() => {
    const canvas = boxCanvasRef.current;
    const doc = boxFrameRef.current?.contentDocument;
    if (canvas && doc?.body) paintBuilderBoxModel(canvas, doc, viewport, scale);
  }, [scale, viewport]);
  useEffect(() => { if (boxModel) paintBoxModel(); }, [boxModel, paintBoxModel]);
  const { sink, copyColor } = inspector;
  const stageRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const pixelsRef = useRef<{ key: string; context: CanvasRenderingContext2D } | null>(null);
  const pixelsKey = `${image}@${viewport.width}x${viewport.height}`;
  const gesture = useMemo(() => createInspectorGesture(viewport, sink, {
    sample: (position) => pixelsRef.current?.key === pixelsKey ? sampleBuilderColor(pixelsRef.current.context, position, viewport) : null,
    screenScale: () => (stageRef.current?.getBoundingClientRect().width ?? viewport.width) / viewport.width,
    click: (_position, selected) => selected ? copyColor(selected) : sink.setStatus("Reference colors are not ready yet. Try again."),
  }), [copyColor, pixelsKey, sink, viewport]);
  const point = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return builderPreviewPoint((event.clientX - rect.left) * viewport.width / rect.width, (event.clientY - rect.top) * viewport.height / rect.height, viewport);
  };
  const load = (element: HTMLImageElement) => {
    const context = builderImagePixels(element, viewport);
    if (!context) {
      sink.setStatus("Canvas color sampling is unavailable in this browser.");
      return;
    }
    pixelsRef.current = { key: pixelsKey, context };
  };
  useEffect(() => {
    const element = imageRef.current;
    if (element?.complete && element.naturalWidth && pixelsRef.current?.key !== pixelsKey) load(element);
  });
  return <>
    <div className={styles.designCanvas} ref={canvasRef}>
      <div className={`${styles.designPane} ${styles.zoomPane}`} data-builder-zoom-pane="">
        <figure ref={stageRef} className={`${styles.blueprintFigure} ${styles.inspectableStage}`} style={{ width: viewport.width * scale, height: viewport.height * scale }}>
          <img ref={imageRef} src={image} alt={alt} draggable={false} onLoad={(event) => load(event.currentTarget)} onError={() => sink.setStatus("The reference image could not be loaded.")} />
          {boxModel && <>
            <iframe ref={boxFrameRef} className={styles.boxModelSource} title="Reference layout for the box model" aria-hidden="true" tabIndex={-1} sandbox="allow-same-origin" srcDoc={codeDocument(boxModelSource, viewport.width, viewport.height, contentVersion)} style={{ width: viewport.width, height: viewport.height }} onLoad={paintBoxModel} />
            <canvas ref={boxCanvasRef} className={styles.boxModelLayer} aria-hidden="true" />
          </>}
          <BuilderInspectorOverlay gridSize={gridSize} scale={scale} marquee={inspector.marquee} />
          <div
            className={styles.inspectorSurface}
            aria-hidden="true"
            onPointerDown={(event) => {
              if (event.button !== 0 || !gesture.down(event.pointerId, point(event))) return;
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => gesture.move(event.pointerId, point(event))}
            onPointerUp={(event) => gesture.up(event.pointerId, point(event))}
            onPointerCancel={() => gesture.cancel()}
            onPointerLeave={() => gesture.leave()}
          />
        </figure>
      </div>
    </div>
  </>;
}

function BuilderLivePreview({ source, viewport, scale, contentVersion, canvasRef, inspector, gridSize, referenceImage, compareMode, diffImage, boxModel }: {
  source: LevelCodeVersion;
  viewport: BuilderViewportSize;
  scale: number;
  contentVersion?: string | number;
  canvasRef: RefObject<HTMLDivElement | null>;
  inspector: ReturnType<typeof useBuilderInspector>;
  gridSize: number;
  referenceImage?: string;
  compareMode: BuilderCompareMode;
  diffImage: string | null;
  boxModel: boolean;
}) {
  const { sink, copyColor } = inspector;
  const comparing = compareMode === "split" && Boolean(referenceImage);
  const [revealPosition, setRevealPosition] = useState(50);
  const [frameVersion, setFrameVersion] = useState(0);
  const pixelsRef = useRef<CanvasRenderingContext2D | null>(null);
  const referencePixelsRef = useRef<{ image: string; context: CanvasRenderingContext2D } | null>(null);
  const compareRef = useRef({ active: comparing, position: revealPosition, image: referenceImage });
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const boxCanvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const paintBoxModel = useCallback(() => {
    const canvas = boxCanvasRef.current;
    const doc = frameRef.current?.contentDocument;
    if (canvas && doc) paintBuilderBoxModel(canvas, doc, viewport, scale);
  }, [scale, viewport]);
  const paintBoxModelRef = useRef(paintBoxModel);
  useEffect(() => {
    compareRef.current = { active: comparing, position: revealPosition, image: referenceImage };
  }, [comparing, referenceImage, revealPosition]);
  useEffect(() => {
    paintBoxModelRef.current = paintBoxModel;
    if (boxModel) paintBoxModel();
  }, [boxModel, frameVersion, paintBoxModel]);
  const loadReferencePixels = (element: HTMLImageElement) => {
    const context = builderImagePixels(element, viewport);
    referencePixelsRef.current = context && referenceImage ? { image: referenceImage, context } : null;
  };
  const moveReveal = (event: ReactPointerEvent<HTMLElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect?.width) setRevealPosition(Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100)));
  };
  const cleanupRef = useRef<(() => void) | null>(null);
  const generationRef = useRef(0);
  useEffect(() => () => {
    generationRef.current += 1;
    cleanupRef.current?.();
  }, []);

  const onFrameLoad = (frame: HTMLIFrameElement) => {
    cleanupRef.current?.();
    generationRef.current += 1;
    const doc = frame.contentDocument;
    frameRef.current = frame;
    setFrameVersion((version) => version + 1);
    pixelsRef.current = null;
    sink.setColor(null);
    sink.setMarquee(null);
    sink.setDragging(false);
    sink.setStatus("");
    if (!doc?.documentElement) {
      sink.setStatus("The preview is unavailable for inspection.");
      return;
    }

    let lastPosition: BuilderPoint | null = null;
    let pendingCopy: BuilderPoint | null = null;
    let sampling = true;
    const point = (event: PointerEvent) => builderPreviewPoint(event.clientX, event.clientY, viewport);
    const sample = (position: BuilderPoint) => {
      const reveal = compareRef.current;
      const reference = referencePixelsRef.current;
      if (reveal.active && position.x < reveal.position / 100 * viewport.width) {
        return reference && reference.image === reveal.image ? sampleBuilderColor(reference.context, position, viewport) : null;
      }
      const context = pixelsRef.current;
      if (!context) return null;
      try {
        return sampleBuilderColor(context, position, viewport);
      } catch {
        pixelsRef.current = null;
        sink.setStatus("Preview colors could not be read. Check image permissions.");
        return null;
      }
    };
    const gesture = createInspectorGesture(viewport, sink, {
      sample,
      screenScale: () => frame.getBoundingClientRect().width / viewport.width,
      click: (position, selected) => {
        if (sampling) pendingCopy = position;
        else if (selected) copyColor(selected);
        else sink.setStatus("Preview colors are not ready yet. Try again.");
      },
    });
    const move = (event: PointerEvent) => {
      lastPosition = point(event);
      gesture.move(event.pointerId, lastPosition);
    };
    const down = (event: PointerEvent) => {
      document.dispatchEvent(new Event(inspectorPointerDown));
      if (event.button !== 0 || !gesture.down(event.pointerId, point(event))) return;
      event.preventDefault();
      doc.documentElement.setPointerCapture(event.pointerId);
    };
    const up = (event: PointerEvent) => gesture.up(event.pointerId, point(event));
    const cancel = () => gesture.cancel();
    const leave = (event: PointerEvent) => {
      if (event.relatedTarget) return;
      if (!gesture.active()) lastPosition = null;
      gesture.leave();
    };
    const preventNavigation = (event: MouseEvent) => event.preventDefault();
    const refreshPixels = () => {
      const generation = ++generationRef.current;
      const offset = { x: doc.defaultView?.scrollX ?? 0, y: doc.defaultView?.scrollY ?? 0 };
      void captureBuilderCanvas(doc, viewport, offset, true).then((canvas) => {
        if (generation !== generationRef.current) return;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("Canvas color sampling is unavailable in this browser.");
        pixelsRef.current = context;
        sampling = false;
        if (!gesture.active() && lastPosition) sink.setColor(sample(lastPosition));
        if (pendingCopy) {
          const selected = sample(pendingCopy);
          pendingCopy = null;
          if (selected) copyColor(selected);
          else sink.setStatus("Could not read the selected color.");
        }
      }).catch((error: unknown) => {
        if (generation === generationRef.current) {
          sampling = false;
          pendingCopy = null;
          sink.setStatus(error instanceof Error ? `Cannot inspect preview colors: ${error.message}` : "Cannot inspect preview colors.");
        }
      });
    };
    let scrollTimer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      generationRef.current += 1;
      sampling = true;
      paintBoxModelRef.current();
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(refreshPixels, 120);
    };
    const listeners: [EventTarget, string, EventListener, boolean?][] = [
      [doc, "pointermove", move as EventListener],
      [doc, "pointerdown", down as EventListener],
      [doc, "pointerup", up as EventListener],
      [doc, "pointercancel", cancel],
      [doc, "pointerout", leave as EventListener],
      [doc, "pointerover", refresh],
      [doc, "click", preventNavigation as EventListener],
      [doc, "scroll", refresh, true],
    ];
    if (doc.defaultView) listeners.push([doc.defaultView, "scroll", refresh]);
    for (const [target, type, listener, capture] of listeners) target.addEventListener(type, listener, capture);
    cleanupRef.current = () => {
      clearTimeout(scrollTimer);
      for (const [target, type, listener, capture] of listeners) target.removeEventListener(type, listener, capture);
    };
    refreshPixels();
  };

  return <>
    <div className={styles.designCanvas} ref={canvasRef}>
      <div className={`${styles.designPane} ${styles.zoomPane}`} data-builder-zoom-pane="">
        <div ref={stageRef} className={styles.livePreviewStage} style={{ width: viewport.width * scale, height: viewport.height * scale }}>
          <iframe title="Your responsive design preview" sandbox="allow-same-origin" srcDoc={codeDocument(source, viewport.width, viewport.height, contentVersion)} style={{ width: viewport.width, height: viewport.height, transform: `scale(${scale})` }} onLoad={(event) => onFrameLoad(event.currentTarget)} />
          {boxModel && <canvas ref={boxCanvasRef} className={styles.boxModelLayer} aria-hidden="true" />}
          {compareMode === "diff" && diffImage && <>
            <img className={styles.liveCompareImage} src={diffImage} alt="" aria-hidden="true" draggable={false} />
            <span className={`${styles.compareLabel} ${styles.submissionLabel}`}>DIFFERENCES</span>
          </>}
          {comparing && <img className={styles.liveCompareImage} src={referenceImage} alt="" aria-hidden="true" draggable={false} style={{ clipPath: `inset(0 ${100 - revealPosition}% 0 0)` }} ref={(element) => { if (element?.complete && element.naturalWidth && referencePixelsRef.current?.image !== referenceImage) loadReferencePixels(element); }} onLoad={(event) => loadReferencePixels(event.currentTarget)} />}
          <BuilderInspectorOverlay gridSize={gridSize} scale={scale} marquee={inspector.marquee} />
          {comparing && <>
            <div className={`${styles.comparisonDivider} ${styles.liveCompareDivider}`} style={{ left: `${revealPosition}%` }} data-inspector-keep="">
              <span
                role="slider" tabIndex={0} aria-label="Reveal the reference over your design" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(revealPosition)}
                onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); moveReveal(event); }}
                onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) moveReveal(event); }}
                onKeyDown={(event) => {
                  const step = event.key === "ArrowLeft" ? -2 : event.key === "ArrowRight" ? 2 : 0;
                  if (!step) return;
                  event.preventDefault();
                  setRevealPosition((position) => Math.max(0, Math.min(100, position + step)));
                }}
              >↔</span>
            </div>
            <span className={`${styles.compareLabel} ${styles.referenceLabel}`}>REFERENCE</span>
            <span className={`${styles.compareLabel} ${styles.submissionLabel}`}>YOUR DESIGN</span>
          </>}
        </div>
      </div>
    </div>
  </>;
}

function PinIcon({ pinned }: { pinned: boolean }) {
  const url = `url(/icons/${pinned ? "push-pin-slash" : "push-pin"}.svg)`;
  return <span aria-hidden="true" className={runnerStyles.pinGlyph} style={{ WebkitMaskImage: url, maskImage: url }} />;
}

function ComparisonTab({ mode, comparison, width, height, revealPosition, onRevealChange, viewportLabel }: {
  mode: "side-by-side" | "differences";
  comparison: ViewportScore;
  width: number;
  height: number;
  revealPosition: number;
  onRevealChange: (position: number) => void;
  viewportLabel: string;
}) {
  const differences = mode === "differences";
  return <section className={styles.resultComparison} role={differences ? undefined : "tabpanel"} aria-label={differences ? "Highlighted differences" : "Side-by-side comparison"}>
    <div className={styles.resultComparisonHeading}><strong>{differences ? "Pixel differences" : "Reveal comparison"}</strong><span>{viewportLabel}</span></div>
    <div className={styles.comparisonViewport}>
      <div className={`${styles.comparisonStage} ${differences ? styles.comparisonHeatmap : ""}`} style={{ width: `${width}px`, aspectRatio: `${width} / ${height}` }}>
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
    <p className={styles.comparisonHint}>{differences ? "Highlighted pixels show differences within the scored area." : "Move the handle left or right to reveal your design over the reference."}</p>
  </section>;
}

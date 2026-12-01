"use client";

import type { DriveStep } from "driver.js";
import dynamic from "next/dynamic";
import {
	type CSSProperties,
	type KeyboardEvent as ReactKeyboardEvent,
	type ReactNode,
	type PointerEvent as ReactPointerEvent,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";
import {
	Group,
	Panel,
	Separator,
	useDefaultLayout,
} from "react-resizable-panels";
import {
	type AdminWorldMove,
	type AdminWorldSelection,
	adminWorldElements,
	installAdminWorldHooks,
} from "./admin-world-hooks";
import BuilderLevel from "./builder-level";
import styles from "./campaign.module.css";
import {
	DEFAULT_PLAYER_PREFERENCES,
	GAME_SPEED_OPTIONS,
	isGameSpeed,
	type PlayerPreferences,
	persistPlayerPreferences,
	readCampaignSolution,
	readPlayerPreferences,
	recordLevelProgress,
	saveCampaignSolution,
} from "./campaign-progress";
import { MAXIMIZE_EVENT, readMaximized } from "./maximize-state";

export {
	DEFAULT_PLAYER_PREFERENCES,
	PLAYER_PREFERENCES_KEY,
	type PlayerPreferences,
	persistPlayerPreferences,
	readPlayerPreferences,
} from "./campaign-progress";

import {
	versionCssContent,
	versionMarkupContent,
	withContentVersion,
} from "./content-version";
import {
	expandLevelTiles,
	normalizeSelfClosingTileShorthand,
} from "./expand-level-tiles";
import {
	type BorderSide,
	borderTouchesRect,
	boxesOverlap,
	edgeXAtY,
	edgeYAtX,
	canTeleportTo,
	findTeleportDestination,
	type GameObject,
	type GameObjectsConfig,
	getStairHopOffset,
	getStepSurface,
	hasSolidBorder,
	hasTag,
	isBrownTile,
	isRedBackground,
	isSolidBorder,
	PORTAL_GROUND_SELECTOR,
	playerReachedPortalGround,
	playerReachedTileMidpoint,
	pickupBoxesOverlap,
	readGameObjects,
	remainingLivesAfterHazard,
	STAIR_HOP_SECONDS,
	START_GROUND_SELECTOR,
	spikeBoxesOverlap,
	teleportPlayerTo,
} from "./game-engine";
import {
	BUDGET_COSTS,
	calculateRunnerScore,
	findBudgetViolations,
	findRestrictionViolations,
	measureLearnerBudget,
	RUNNER_SCORE_WEIGHTS,
	RUNNER_WORLD_HEIGHT,
	scoreLearnerBudget,
} from "./game-rules";
import { nextVisibleLevel } from "./level-order";
import { levelTitleLabel, type CampaignLevel, type CampaignLevelSummary, type LevelCodeVersion, type LevelOptions } from "./level-types";
import QuizLevel from "./quiz-level";
import RunnerWorldInspection, {
	ComputedWorldStyles,
	readWorldDefinitions,
	type WorldDefinitions,
	worldElementAtPoint,
} from "./runner-world-inspection";
import { describeSelectorRule } from "./selector-rules";
import useBodyScrollLock from "./use-body-scroll-lock";
import useDriverTour from "./use-driver-tour";

const RestrictedCodeEditor = dynamic(() => import("./restricted-code-editor"), {
	ssr: false,
	loading: () => <div className={styles.editorLoading}>Loading Monaco…</div>,
});
const PresentationPreview = dynamic(() => import("./presentation-preview"), {
	ssr: false,
});
const ASSET_BASE = "/tiles";
const SYSTEM_CSS_URL = "/game/system.css";
const WIN_PRESENTATION_DELAY = 1800;
const DEATH_SCREEN_DELAY = 2200;
const WIN_SCREEN_DELAY = WIN_PRESENTATION_DELAY - 200;
const RUNNER_TOUR_STEPS: DriveStep[] = [
	{
		element: '[data-tour="campaign-progress"]',
		popover: {
			title: "Your campaign progress",
			description:
				"Open the campaign map to search levels and see your results.",
			side: "bottom",
		},
	},
	{
		element: '[data-tour="level-navigation"]',
		popover: {
			title: "Navigate levels",
			description:
				"Use the arrows to move between levels. Open the campaign map to search or jump to a level.",
			side: "bottom",
		},
	},
	{
		element: '[data-tour="world"]',
		popover: {
			title: "Explore the world",
			description:
				"Drag the world horizontally or use its scrollbar to explore. Click a block to see its computed CSS in Inspector.",
			side: "bottom",
		},
	},
	{
		element: '[data-tour="lesson-tabs"]',
		popover: {
			title: "Objective and tutorial",
			description:
				"Switch between the tutorial, objective, options, and computed CSS inspector.",
			side: "bottom",
		},
	},
	{
		element: '[data-tour="lesson-slides"]',
		popover: {
			title: "Learn as you build",
			description:
				"Read each slide and use the arrows to move through examples. You can return to any slide at any time.",
			side: "left",
		},
	},
	{
		element: '[data-tour="code-tabs"]',
		popover: {
			title: "Edit HTML and CSS",
			description:
				"Choose HTML or CSS to change the level. The budget indicators show how much code each editor uses.",
			side: "top",
		},
	},
	{
		element: '[data-tour="code-editor"]',
		popover: {
			title: "Your code editor",
			description:
				"Edit the source here. Changes update the rendered world, and the level checks its rules as you work.",
			side: "left",
		},
	},
	{
		element: '[data-tour="options-tab"]',
		popover: {
			title: "Game options",
			description:
				"Open the shared options panel to change display settings or personalize the game.",
			side: "top",
		},
		onHighlightStarted: () => {
			document
				.querySelector<HTMLButtonElement>('[data-tour="options-tab"]')
				?.click();
		},
	},
	{
		element: '[data-tour="display-options"]',
		popover: {
			title: "Display options",
			description:
				"Show or hide the background, and highlight solid borders or tiles while you edit and play.",
			side: "top",
		},
	},
	{
		element: '[data-tour="game-options-tab"]',
		popover: {
			title: "Personalize the game",
			description:
				"Open Game options to change your name or choose whether tutorials appear when you enter a level.",
			side: "top",
		},
		onHighlightStarted: () => {
			document
				.querySelector<HTMLButtonElement>('[data-tour="game-options-tab"]')
				?.click();
		},
	},
	{
		element: '[data-tour="player-preferences"]',
		popover: {
			title: "Your learning preferences",
			description:
				"Edit your display name and decide whether lessons open on the tutorial tab. Save your choices here.",
			side: "top",
		},
	},
	{
		element: '[data-tour="run-controls"]',
		popover: {
			title: "Ready to play",
			description:
				"Play starts the runner. Pause and Reset let you inspect and retry your design.",
			side: "top",
		},
	},
];
type EditorTab = "html" | "css";
type GameMode = "ready" | "running" | "paused" | "win" | "complete";
type MotionState = "idle" | "run" | "jump" | "win";
type EndOverlay = "death" | "win" | null;
type PlayerPhysics = {
	x: number;
	y: number;
	vy: number;
	direction: 1 | -1;
	grounded: boolean;
	launched: boolean;
	speedScale: number;
	stairHop?: { startOffset: number; elapsed: number };
};
type WinScore = {
	total: number;
	stars: number;
	budgetScore: number | null;
	budgetUsage: ReturnType<typeof measureLearnerBudget>;
	timeSpent: number;
	timeBudget: number;
	timeScore: number;
	gemsCollected: number;
	gemsTotal: number;
	gemsScore: number | null;
};
const PLAYER_WIDTH = 40;
const PLAYER_HEIGHT = 60;
// Updates parallax layers synchronously; React state lags a frame behind scrollLeft.
function applyParallax(element: HTMLElement | null, scroll: number) {
	if (!element) return;
	element.style.setProperty("--sky-shift", `${scroll * 0.94}px`);
	element.style.setProperty("--far-shift", `${scroll * 0.78}px`);
	element.style.setProperty("--near-shift", `${scroll * 0.55}px`);
}
// Shrink at the start orb, then grow at the pad; scaled by the game speed.
const TELEPORT_PLAYER_OUT_MS = 160;
const TELEPORT_MIN_TRAVEL_MS = 500;
const TELEPORT_MAX_TRAVEL_MS = 1600;
// Fire ball speed in px/ms; keeps the camera pan near running speed.
const TELEPORT_FIRE_SPEED = 0.9;
const TELEPORT_FIRE_OUT_MS = 200;
const TELEPORT_PLAYER_IN_MS = 160;
// The 64px teleport arc sits on top of the start block; the fire ball starts at its center.
const TELEPORT_ARC_CENTER_OFFSET = 34;
// The fire ball fades out hovering just above the end pad artwork.
const TELEPORT_PAD_HOVER_OFFSET = 50;
const FIREBALL_WIDTH = 64;
const FIREBALL_HEIGHT = 48;

function starsForScore(score: number) {
	if (score < 20) return 0;
	if (score < 35) return 1;
	if (score < 55) return 2;
	if (score < 70) return 3;
	if (score < 85) return 4;
	return 5;
}

function escapeHtml(value: string) {
	return value.replace(
		/[&<>"']/g,
		(character) =>
			({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
				character
			] ?? character,
	);
}

function applyNameTemplate(markup: string, name: string) {
	return markup.replace(
		/\{\{\s*name\s*\}\}/gi,
		escapeHtml(name.trim() || "there"),
	);
}

function calculateWinScore(
	level: CampaignLevel,
	source: LevelCodeVersion,
	elapsedSeconds: number,
	gemsCollected: number,
	gemsTotal: number,
): WinScore {
	const budgetUsage = measureLearnerBudget(level, source);
	const budgetScore = scoreLearnerBudget(budgetUsage);
	const timeBudget = Math.max(1, level.scoring.parSeconds);
	const timeOverage = Math.max(0, (elapsedSeconds - timeBudget) / timeBudget);
	const timeScore = Math.max(0, 100 * (1 - timeOverage));
	const { total, gemsScore } = calculateRunnerScore(
		budgetScore,
		timeScore,
		gemsCollected,
		gemsTotal,
	);
	return {
		total,
		stars: starsForScore(total),
		budgetScore,
		budgetUsage,
		timeSpent: elapsedSeconds,
		timeBudget,
		timeScore,
		gemsCollected,
		gemsTotal,
		gemsScore,
	};
}

function formatRunTime(seconds: number) {
	const totalMilliseconds = Math.floor(seconds * 1000);
	const minutes = Math.floor(totalMilliseconds / 60_000)
		.toString()
		.padStart(2, "0");
	const wholeSeconds = Math.floor(totalMilliseconds / 1000) % 60;
	const milliseconds = totalMilliseconds % 1000;
	return `${minutes}:${wholeSeconds.toString().padStart(2, "0")}.${milliseconds.toString().padStart(3, "0")}`;
}

function getSpawnPhysics(
	root: HTMLElement | null,
	config: GameObjectsConfig,
): PlayerPhysics | null {
	if (!root) return null;
	const ground = root.querySelector<HTMLElement>(START_GROUND_SELECTOR);
	if (!ground) return null;
	const support = readGameObjects(root, config).find(
		(object) => object.element === ground,
	);
	if (!support) return null;
	const width = support.right - support.left;
	const side = ground.classList.contains("left")
		? 0.25
		: ground.classList.contains("middle")
			? 0.5
			: 0.75;
	// Keep the whole runner on the platform, even when it is narrow.
	const centerX =
		width <= PLAYER_WIDTH
			? support.left + width / 2
			: Math.min(
					Math.max(
						support.left + width * side,
						support.left + PLAYER_WIDTH / 2,
					),
					support.right - PLAYER_WIDTH / 2,
				);
	const x = centerX - PLAYER_WIDTH / 2;
	const surfaceY = edgeYAtX(support.edges.top, centerX) ?? support.top;
	return {
		x,
		y: surfaceY - PLAYER_HEIGHT,
		vy: 0,
		direction: 1,
		grounded: !!support,
		launched: false,
		speedScale: 1,
	};
}

function numberParameter(
	object: GameObject | undefined,
	name: string,
	fallback: number,
) {
	const value = object?.parameters[name];
	return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

type CampaignGameProps = {
	levels: CampaignLevel[];
	navigationLevels?: CampaignLevelSummary[];
	gameObjectsConfig: GameObjectsConfig;
	selectedId: string;
	onSelectLevel: (id: string) => void;
	locale?: string;
	playbackOnly?: boolean;
	playbackSource?: LevelCodeVersion;
	playbackSolution?: boolean;
	showBackground?: boolean;
	onShowBackgroundChange?: (show: boolean) => void;
	highlightTiles?: boolean;
	onHighlightTilesChange?: (show: boolean) => void;
	highlightSolidBorders?: boolean;
	onHighlightSolidBordersChange?: (show: boolean) => void;
	autoAnnotate?: boolean;
	onAutoAnnotateChange?: (show: boolean) => void;
	embedOnly?: boolean;
	adminPreview?: boolean;
	adminPlayLabel?: string;
	adminControlsTarget?: HTMLElement | null;
	adminSelectionIndex?: number | null;
	adminHighlightSelector?: string | null;
	adminHighlightIndexes?: readonly number[];
	onAdminSelect?: (selection: AdminWorldSelection | null) => void;
	onAdminReorder?: (move: AdminWorldMove, source: string) => void;
	autoRun?: boolean;
	speedMultiplier?: number;
	repeatDelayMs?: number;
};

function AdminPreviewPortal({
	enabled,
	children,
}: {
	enabled: boolean;
	children: ReactNode;
}) {
	if (enabled && typeof document !== "undefined")
		return createPortal(children, document.body);
	return children;
}

// react-resizable-panels reads localStorage eagerly, which does not exist while server-rendering.
const splitStorage =
	typeof window === "undefined"
		? { getItem: () => null, setItem: () => undefined }
		: window.localStorage;

export default function CampaignGame(props: CampaignGameProps) {
	const level =
		props.levels.find((entry) => entry.levelId === props.selectedId) ??
		props.levels[0];
	const nextLevel = nextVisibleLevel(props.navigationLevels ?? props.levels, level.levelId);
	if (level.kind === "quiz") {
		return (
			<QuizLevel
				level={level}
				adminPreview={props.adminPreview}
				locale={props.locale}
				tourEnabled={
					!props.playbackOnly && !props.embedOnly && !props.adminPreview
				}
				onSelectLevel={props.onSelectLevel}
				nextLevel={nextLevel}
			/>
		);
	}
	if (level.kind === "builder") {
		return (
			<BuilderLevel
				level={level}
				locale={props.locale}
				onSelectLevel={props.onSelectLevel}
				nextLevel={nextLevel}
				playbackOnly={props.playbackOnly}
				playbackSource={props.playbackSource}
				playbackSolution={props.playbackSolution}
				adminPreview={props.adminPreview}
				tourEnabled={!props.embedOnly && !props.adminPreview}
			/>
		);
	}
	return <RunnerCampaignGame {...props} />;
}

function RunnerCampaignGame({
	levels,
	navigationLevels = levels,
	gameObjectsConfig,
	selectedId,
	onSelectLevel,
	locale = "en-US",
	playbackOnly = false,
	playbackSource,
	playbackSolution = false,
	showBackground: showBackgroundOverride,
	onShowBackgroundChange,
	highlightTiles: highlightTilesOverride,
	onHighlightTilesChange,
	highlightSolidBorders: highlightSolidBordersOverride,
	onHighlightSolidBordersChange,
	autoAnnotate: autoAnnotateOverride,
	onAutoAnnotateChange,
	embedOnly = false,
	adminPreview = false,
	adminPlayLabel,
	adminControlsTarget,
	adminSelectionIndex = null,
	adminHighlightSelector = null,
	adminHighlightIndexes = [],
	onAdminSelect,
	onAdminReorder,
	autoRun = false,
	speedMultiplier = 1,
	repeatDelayMs = 2500,
}: CampaignGameProps) {
	const level =
		levels.find((entry) => entry.levelId === selectedId) ?? levels[0];
	const source = playbackSource ?? level.initial;
	const [html, setHtml] = useState(source.html);
	const [css, setCss] = useState(source.css);
	const [editorTab, setEditorTab] = useState<EditorTab>("css");
	const [cssPinned, setCssPinned] = useState(false);
	const [maximized, setMaximized] = useState(false);
	const [splitReady, setSplitReady] = useState(false);
	const [narrow, setNarrow] = useState(false);
	const pinLayout = useDefaultLayout({
		id: "player-code-split",
		panelIds: ["pinned-html", "pinned-css"],
		storage: splitStorage,
		onlySaveAfterUserInteractions: true,
	});
	const workbenchLayout = useDefaultLayout({
		id: "player-workbench-split",
		panelIds: ["lesson", "code"],
		storage: splitStorage,
		onlySaveAfterUserInteractions: true,
	});
	useEffect(() => {
		setCssPinned(window.localStorage.getItem("gem-player-css-pinned") === "1");
		setMaximized(readMaximized());
		const onMaximize = () => setMaximized(readMaximized());
		window.addEventListener(MAXIMIZE_EVENT, onMaximize);
		const query = window.matchMedia("(max-width: 800px)");
		const update = () => setNarrow(query.matches);
		update();
		setSplitReady(true);
		query.addEventListener("change", update);
		return () => {
			query.removeEventListener("change", update);
			window.removeEventListener(MAXIMIZE_EVENT, onMaximize);
		};
	}, []);
	const toggleCssPin = () =>
		setCssPinned((current) => {
			window.localStorage.setItem("gem-player-css-pinned", current ? "0" : "1");
			return !current;
		});
	const [learningTab, setLearningTab] = useState<"objective" | "tutorial">(
		"objective",
	);
	const [utilityTab, setUtilityTab] = useState<
		"options" | "inspector" | "rules" | null
	>(null);
	const [worldSelection, setWorldSelection] = useState<{
		levelId: string;
		source: string;
		index: number;
	} | null>(null);
	const [frameReady, setFrameReady] = useState(false);
	const [runMode, setRunMode] = useState<GameMode>("ready");
	const [motion, setMotion] = useState<MotionState>("idle");
	const [lives, setLives] = useState(
		level.options.maxLives - (level.levelId === "01-06-health-pickup" ? 1 : 0),
	);
	const [gems, setGems] = useState(0);
	const [seconds, setSeconds] = useState(0);
	const [message, setMessage] = useState("Ready. Press Run to begin.");
	const [complete, setComplete] = useState(false);
	const [endOverlay, setEndOverlay] = useState<EndOverlay>(null);
	const [preferences, setPreferences] = useState<PlayerPreferences>(
		DEFAULT_PLAYER_PREFERENCES,
	);
	const [preferencesLoaded, setPreferencesLoaded] = useState(false);
	const [welcomeOpen, setWelcomeOpen] = useState(false);
	const [welcomeCompleted, setWelcomeCompleted] = useState(false);
	const [preferencesSaved, setPreferencesSaved] = useState(false);
	const gameSpeed =
		playbackOnly || embedOnly ? 1 : (preferences.gameSpeed ?? 1);
	useBodyScrollLock(endOverlay !== null || welcomeOpen);
	const [winScore, setWinScore] = useState<WinScore | null>(null);
	const [winRejections, setWinRejections] = useState<string[]>([]);
	const [internalHighlightSolidBorders, setInternalHighlightSolidBorders] =
		useState(false);
	const [internalHighlightTiles, setInternalHighlightTiles] = useState(false);
	const highlightSolidBorders =
		highlightSolidBordersOverride ?? internalHighlightSolidBorders;
	const highlightTiles = highlightTilesOverride ?? internalHighlightTiles;
	const updateHighlightSolidBorders = (show: boolean) => {
		setInternalHighlightSolidBorders(show);
		onHighlightSolidBordersChange?.(show);
	};
	const updateHighlightTiles = (show: boolean) => {
		setInternalHighlightTiles(show);
		onHighlightTilesChange?.(show);
	};
	const [internalShowBackground, setInternalShowBackground] = useState(true);
	const showBackground = showBackgroundOverride ?? internalShowBackground;
	const updateShowBackground = (show: boolean) => {
		setInternalShowBackground(show);
		onShowBackgroundChange?.(show);
	};
	const [internalAutoAnnotate, setInternalAutoAnnotate] = useState(false);
	const autoAnnotate = autoAnnotateOverride ?? internalAutoAnnotate;
	const updateAutoAnnotate = (show: boolean) => {
		setInternalAutoAnnotate(show);
		onAutoAnnotateChange?.(show);
	};
	const [isPanningWorld, setIsPanningWorld] = useState(false);
	const [scrollPosition, setScrollPosition] = useState(0);
	const [visibleWorldWidth, setVisibleWorldWidth] = useState(0);
	const [worldWidth, setWorldWidth] = useState(1800);
	const worldPanRef = useRef<{
		pointerId: number;
		startX: number;
		startY: number;
		startScroll: number;
		dragged: boolean;
		captureTarget?: Element;
		fromFrame: boolean;
	} | null>(null);
	const scrollbarRef = useRef<HTMLDivElement>(null);
	const scrollbarThumbDragRef = useRef<{
		pointerId: number;
		startX: number;
		startScroll: number;
	} | null>(null);
	const frameRef = useRef<HTMLIFrameElement>(null);
	const worldDefinitionsRef = useRef<WorldDefinitions>(new Map());
	const adminHooksCleanupRef = useRef<(() => void) | null>(null);
	const adminElementsRef = useRef<HTMLElement[]>([]);
	const worldResizeObserverRef = useRef<ResizeObserver | null>(null);
	const viewportRef = useRef<HTMLDivElement>(null);
	const solidBorderOverlayRef = useRef<SVGSVGElement>(null);
	const tileOutlineOverlayRef = useRef<SVGSVGElement>(null);
	const playerRef = useRef<HTMLDivElement>(null);
	const fireballRef = useRef<HTMLImageElement | null>(null);
	const stageCanvasRef = useRef<HTMLDivElement | null>(null);
	const teleportRef = useRef<{
		start: GameObject;
		destination: GameObject;
		elapsed: number;
		moved: boolean;
	} | null>(null);
	const playerImageRef = useRef<HTMLImageElement>(null);
	const idleAnimationNonceRef = useRef(0);
	const physicsRef = useRef<PlayerPhysics>({
		x: 0,
		y: 0,
		vy: 0,
		direction: 1,
		grounded: false,
		launched: false,
		speedScale: 1,
	});
	const modeRef = useRef<GameMode>(runMode);
	const motionRef = useRef<MotionState>(motion);
	const winStartedRef = useRef(0);
	const winDurationRef = useRef(WIN_PRESENTATION_DELAY);
	const winStoppedRef = useRef(false);
	const winOverlayTimerRef = useRef<number | null>(null);
	const dyingRef = useRef(false);
	const deathCauseRef = useRef("");
	const [deathCause, setDeathCause] = useState("");
	const runSegmentStartedAtRef = useRef(0);
	const elapsedBeforeSegmentRef = useRef(0);
	const lastTimerRef = useRef(0);
	const priorContactsRef = useRef<Set<string>>(new Set());
	const collectedRef = useRef<Set<string>>(new Set());
	const collectedGemsRef = useRef<Set<string>>(new Set());
	const sourceForScoringRef = useRef<LevelCodeVersion>({ html, css });
	const livesRef = useRef(lives);
	const gemsRef = useRef(gems);
	const [htmlForValidation, setHtmlForValidation] = useState(html);
	useEffect(() => {
		if (playbackOnly || embedOnly) {
			setPreferencesLoaded(true);
			return;
		}
		const storedPreferences = readPlayerPreferences(locale);
		if (storedPreferences === null) {
			setWelcomeOpen(true);
		} else {
			setPreferences(storedPreferences);
			setWelcomeCompleted(true);
		}
		setPreferencesLoaded(true);
	}, [playbackOnly, embedOnly, locale]);

	useEffect(() => {
		if (!preferencesLoaded) return;
		setLearningTab(preferences.showTutorials ? "tutorial" : "objective");
	}, [level.levelId, preferences.showTutorials, preferencesLoaded]);

	useEffect(() => {
		setUtilityTab(null);
		setWorldSelection(null);
	}, [level.levelId]);

	const startGameTour = useDriverTour(
		"run",
		RUNNER_TOUR_STEPS,
		preferencesLoaded &&
			welcomeCompleted &&
			!welcomeOpen &&
			!playbackOnly &&
			!embedOnly &&
			!adminPreview,
	);

	sourceForScoringRef.current = { html, css };
	const restrictionViolationsRef = useRef<string[]>([]);

	const setPlayerAnimation = useCallback(
		(name: string, restart = false) => {
			const image = playerImageRef.current;
			if (!image || (!restart && image.dataset.animation === name)) return;
			image.dataset.animation = name;
			const asset = withContentVersion(
				`${ASSET_BASE}/${name}`,
				level.contentVersion,
			);
			const restartQuery = restart
				? `${asset.includes("?") ? "&" : "?"}restart=${++idleAnimationNonceRef.current}`
				: "";
			image.src = `${asset}${restartQuery}`;
		},
		[level.contentVersion],
	);

	modeRef.current = runMode;
	motionRef.current = motion;
	livesRef.current = lives;
	gemsRef.current = gems;

	useEffect(() => {
		if (winOverlayTimerRef.current !== null)
			window.clearTimeout(winOverlayTimerRef.current);
		winOverlayTimerRef.current = null;
		dyingRef.current = false;
		teleportRef.current = null;
		deathCauseRef.current = "";
		setDeathCause("");
		const savedSolution =
			playbackOnly || embedOnly || adminPreview
				? undefined
				: readCampaignSolution(locale, level.levelId);
		// An earlier editor bug could store the HTML source as the CSS source.
		const initialCode =
			savedSolution && !/^\s*<(?:main|div)\b/i.test(savedSolution.css)
				? savedSolution
				: source;
		setHtml(initialCode.html);
		setCss(initialCode.css);
		setRunMode("ready");
		modeRef.current = "ready";
		setMotion("idle");
		motionRef.current = "idle";
		setPlayerAnimation("idle.gif", true);
		setLives(
			level.options.maxLives -
				(level.levelId === "01-06-health-pickup" ? 1 : 0),
		);
		setGems(0);
		setSeconds(0);
		setComplete(false);
		setEndOverlay(null);
		setWinScore(null);
		setWinRejections([]);
		setMessage("Ready. Press Run to begin.");
		physicsRef.current = {
			x: 0,
			y: 0,
			vy: 0,
			direction: 1,
			grounded: false,
			launched: false,
			speedScale: 1,
		};
		collectedRef.current.clear();
		collectedGemsRef.current.clear();
		priorContactsRef.current.clear();
		if (viewportRef.current) viewportRef.current.scrollLeft = 0;
	}, [
		level.levelId,
		source.html,
		source.css,
		locale,
		playbackOnly,
		embedOnly,
		adminPreview,
		setPlayerAnimation,
	]);

	useEffect(
		() => () => {
			if (winOverlayTimerRef.current !== null)
				window.clearTimeout(winOverlayTimerRef.current);
			worldResizeObserverRef.current?.disconnect();
		},
		[],
	);

	const applyFrame = useCallback(() => {
		const document = frameRef.current?.contentDocument;
		if (!document?.head || !document.body) return;
		adminHooksCleanupRef.current?.();
		adminHooksCleanupRef.current = null;
		let systemStyleSheet = document.getElementById(
			"runner-system-css",
		) as HTMLLinkElement | null;
		if (!systemStyleSheet) {
			systemStyleSheet = document.createElement("link");
			systemStyleSheet.id = "runner-system-css";
			systemStyleSheet.rel = "stylesheet";
			document.head.appendChild(systemStyleSheet);
		}
		const systemCssUrl = withContentVersion(
			SYSTEM_CSS_URL,
			level.contentVersion,
		);
		if (systemStyleSheet.href !== new URL(systemCssUrl, document.baseURI).href)
			systemStyleSheet.href = systemCssUrl;
		document.documentElement.style.setProperty(
			"--runner-start-art",
			`url("${withContentVersion(`${ASSET_BASE}/start.png`, level.contentVersion)}")`,
		);
		document.documentElement.style.setProperty(
			"--runner-portal-art",
			`url("${withContentVersion(`${ASSET_BASE}/portal-shimmer.gif`, level.contentVersion)}")`,
		);
		document.body.innerHTML = normalizeSelfClosingTileShorthand(html);
		const levelRoot = document.querySelector<HTMLElement>("main.level");
		if (adminPreview)
			adminElementsRef.current = levelRoot ? adminWorldElements(levelRoot) : [];
		if (!embedOnly)
			worldDefinitionsRef.current = levelRoot
				? readWorldDefinitions(levelRoot)
				: new Map();
		if (levelRoot) {
			expandLevelTiles(levelRoot);
			versionMarkupContent(levelRoot, level.contentVersion);
		}
		if (levelRoot && !levelRoot.querySelector(".kill-zone")) {
			const killZone = document.createElement("div");
			killZone.id = "kill-zone";
			killZone.className = "kill-zone trigger";
			killZone.setAttribute("aria-hidden", "true");
			levelRoot.appendChild(killZone);
		}
		let levelSystemStyle = document.getElementById(
			"runner-level-system-css",
		) as HTMLStyleElement | null;
		if (!levelSystemStyle) {
			levelSystemStyle = document.createElement("style");
			levelSystemStyle.id = "runner-level-system-css";
			document.head.appendChild(levelSystemStyle);
		}
		levelSystemStyle.textContent = versionCssContent(
			level.systemCss ?? "",
			level.contentVersion,
		);
		let authoredStyle = document.getElementById(
			"runner-authored-css",
		) as HTMLStyleElement | null;
		if (!authoredStyle) {
			authoredStyle = document.createElement("style");
			authoredStyle.id = "runner-authored-css";
			document.head.appendChild(authoredStyle);
		}
		authoredStyle.textContent = versionCssContent(css, level.contentVersion);
		worldResizeObserverRef.current?.disconnect();
		if (levelRoot) {
			const measureWorld = () => {
				const width = Math.ceil(levelRoot.getBoundingClientRect().width);
				if (width > 0)
					setWorldWidth((current) => (current === width ? current : width));
			};
			const observer = new ResizeObserver(measureWorld);
			observer.observe(levelRoot);
			worldResizeObserverRef.current = observer;
			requestAnimationFrame(measureWorld);
		}
		setHtmlForValidation(html);
		setFrameReady(Boolean(levelRoot));
		if (adminPreview) {
			adminHooksCleanupRef.current = installAdminWorldHooks(
				document,
				adminElementsRef.current,
				{
					selectedIndex: adminSelectionIndex,
					highlightSelector: adminHighlightSelector,
					highlightIndexes: adminHighlightIndexes,
					onSelect: onAdminSelect ?? (() => {}),
					onReorder: (move) => onAdminReorder?.(move, html),
				},
				true,
			);
		}
	}, [css, embedOnly, html, level.contentVersion, level.systemCss]);

	useEffect(() => {
		applyFrame();
	}, [applyFrame]);

	useEffect(() => {
		const frameDocument = frameRef.current?.contentDocument;
		if (!frameDocument?.body) return;
		frameDocument.body.classList.toggle(
			"runner-running",
			runMode === "running",
		);
		for (const animation of frameDocument.body.getAnimations({
			subtree: true,
		})) {
			animation.playbackRate = gameSpeed * speedMultiplier;
			if (runMode === "ready") {
				animation.pause();
				animation.currentTime = 0;
			} else if (runMode === "running") {
				animation.play();
			} else {
				animation.pause();
			}
		}
	}, [
		css,
		frameReady,
		gameSpeed,
		html,
		level.levelId,
		runMode,
		speedMultiplier,
	]);

	useEffect(() => {
		if (!adminPreview || !frameReady) return;
		const document = frameRef.current?.contentDocument;
		if (!document) return;
		adminHooksCleanupRef.current?.();
		adminHooksCleanupRef.current = installAdminWorldHooks(
			document,
			adminElementsRef.current,
			{
				selectedIndex: adminSelectionIndex,
				highlightSelector: adminHighlightSelector,
				highlightIndexes: adminHighlightIndexes,
				onSelect: onAdminSelect ?? (() => {}),
				onReorder: (move) => onAdminReorder?.(move, html),
			},
		);
		return () => {
			adminHooksCleanupRef.current?.();
			adminHooksCleanupRef.current = null;
		};
	}, [
		adminPreview,
		adminSelectionIndex,
		adminHighlightSelector,
		adminHighlightIndexes,
		highlightSolidBorders,
		highlightTiles,
		frameReady,
		html,
		css,
		onAdminSelect,
		onAdminReorder,
	]);

	const restrictionViolations = useMemo(
		() => findRestrictionViolations(level, { html: htmlForValidation, css }),
		[level, htmlForValidation, css],
	);
	const budgetViolations = useMemo(
		() =>
			playbackSolution
				? []
				: findBudgetViolations(level, { html: htmlForValidation, css }),
		[level, htmlForValidation, css, playbackSolution],
	);
	const restrictionWarnings = useMemo(
		() => [...restrictionViolations, ...budgetViolations],
		[restrictionViolations, budgetViolations],
	);
	// Forbidden code is flagged in the editor and rejected on completion, but does not stop a run.
	const runBlockers: string[] = [];
	restrictionViolationsRef.current = restrictionViolations;
	const budgetUsage = useMemo(
		() => measureLearnerBudget(level, { html, css }),
		[level, html, css],
	);

	useEffect(() => {
		let frame = 0;
		let previousTime = performance.now();
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const step = (now: number) => {
			const frameDelta = Math.min(
				0.04,
				Math.max(0.001, (now - previousTime) / 1000),
			);
			previousTime = now;
			const options = level.options;
			const physics = physicsRef.current;
			const document = frameRef.current?.contentDocument;
			const root = document?.querySelector<HTMLElement>("main.level");
			const allObjects: GameObject[] = root
				? readGameObjects(root, gameObjectsConfig)
				: [];
			const objects = allObjects.filter(
				(object) => !collectedRef.current.has(object.id) || hasSolidBorder(object),
			);
			const totalGems = allObjects.filter(
				(object) =>
					hasTag(object, "gem", "pickable") &&
					!hasTag(
						object,
						"health",
						"enemy",
						"spike",
						"hazard",
						"portal",
						"exit",
					),
			).length;
			const levelObject = objects.find((object) => hasTag(object, "level"));
			const gravity = numberParameter(levelObject, "gravity", options.gravity);
			const runSpeed =
				numberParameter(levelObject, "runSpeed", options.runSpeed) *
				speedMultiplier;
			const solidBorderEdges: string[] = [];
			const tileOutlineRects: string[] = [];
			if (highlightTiles) {
				for (const element of worldDefinitionsRef.current.keys()) {
					if (
						element.matches(".kill-zone") ||
						!element.matches(
							"main.level > *, .path > *, [class], [id], [style]",
						)
					)
						continue;
					const { left, top, width, height } = element.getBoundingClientRect();
					if (
						width <= 0 ||
						height <= 0 ||
						document?.defaultView?.getComputedStyle(element).visibility !==
							"visible"
					)
						continue;
					tileOutlineRects.push(
						`<rect x="${left}" y="${top}" width="${width}" height="${height}"/>`,
					);
				}
			}
			if (tileOutlineOverlayRef.current)
				tileOutlineOverlayRef.current.innerHTML = tileOutlineRects.join("");
			if (highlightSolidBorders) {
				for (const object of objects) {
					for (const side of [
						"top",
						"right",
						"bottom",
						"left",
					] as BorderSide[]) {
						if (!isSolidBorder(object, side)) continue;
						const edge = object.edges[side];
						solidBorderEdges.push(
							`<line x1="${edge.start.x}" y1="${edge.start.y}" x2="${edge.end.x}" y2="${edge.end.y}"/>`,
						);
					}
				}
			}
			if (solidBorderOverlayRef.current)
				solidBorderOverlayRef.current.innerHTML = solidBorderEdges.join("");
			const mode = modeRef.current;
			let stoppedOnRedGround = false;

			if (mode === "win") {
				if (
					now - winStartedRef.current > winDurationRef.current &&
					!winStoppedRef.current
				) {
					winStoppedRef.current = true;
					modeRef.current = "complete";
					setRunMode("complete");
					setMotion("idle");
					motionRef.current = "idle";
					setMessage("Portal reached. Level complete!");
				}
			} else if (mode === "ready") {
				const spawn = getSpawnPhysics(root ?? null, gameObjectsConfig);
				if (spawn) physicsRef.current = spawn;
			}
			const advancePhysics = (delta: number) => {
				stoppedOnRedGround = false;
				const oldX = physics.x;
				const oldY = physics.y;
				const oldRect = {
					left: oldX,
					top: oldY,
					right: oldX + PLAYER_WIDTH,
					bottom: oldY + PLAYER_HEIGHT,
				};
				let speedScale = physics.speedScale;
				for (const object of objects) {
					if (!hasTag(object, "ground")) continue;
					const horizontalOverlap =
						oldRect.right > object.left && oldRect.left < object.right;
					const verticalOverlap =
						oldRect.bottom > object.top && oldRect.top < object.bottom;
					const touchingTop =
						horizontalOverlap && Math.abs(oldRect.bottom - object.top) <= 1;
					const touchingBottom =
						horizontalOverlap && Math.abs(oldRect.top - object.bottom) <= 1;
					const touchingLeft =
						verticalOverlap && Math.abs(oldRect.right - object.left) <= 1;
					const touchingRight =
						verticalOverlap && Math.abs(oldRect.left - object.right) <= 1;
					const touching = new Set<BorderSide>();
					if (touchingTop) touching.add("top");
					if (touchingBottom) touching.add("bottom");
					if (touchingLeft) touching.add("left");
					if (touchingRight) touching.add("right");
					if (boxesOverlap(oldRect, object)) {
						for (const side of [
							"top",
							"right",
							"bottom",
							"left",
						] as BorderSide[])
							touching.add(side);
					}
					const atGroundActionPoint =
						hasTag(object, "ground") &&
						playerReachedTileMidpoint(
							object,
							oldX,
							PLAYER_WIDTH,
							physics.direction,
						);
					const contactingGround = atGroundActionPoint && touching.size > 0;
					if (
						contactingGround &&
						isRedBackground(object) &&
						object.parameters.stopOnRed !== false
					)
						stoppedOnRedGround = true;
					if (!hasTag(object, "ground")) continue;
					if (atGroundActionPoint)
						for (const side of touching) {
							const border = object.borders[side];
							if (border.style === "dotted" && border.width > 0)
								speedScale = numberParameter(object, "dottedMultiplier", 0.55);
							if (border.style === "dashed" && border.width > 0)
								speedScale = numberParameter(object, "dashedMultiplier", 1.6);
						}
				}
				physics.speedScale = speedScale;
				if (stoppedOnRedGround) speedScale = 0;

				const borderSides: BorderSide[] = ["top", "right", "bottom", "left"];
				const surfaceYAt = (
					object: GameObject,
					side: BorderSide,
					centerX: number,
				) => {
					const edge = object.edges[side];
					const minX = Math.min(edge.start.x, edge.end.x),
						maxX = Math.max(edge.start.x, edge.end.x);
					if (
						centerX + PLAYER_WIDTH / 2 < minX - 1 ||
						centerX - PLAYER_WIDTH / 2 > maxX + 1
					)
						return null;
					return edgeYAtX(edge, Math.max(minX, Math.min(maxX, centerX)));
				};
				const priorFoot = oldY + PLAYER_HEIGHT;
				let priorSupport:
					| { object: GameObject; side: BorderSide; y: number }
					| undefined;
				if (physics.grounded) {
					for (const object of objects)
						for (const side of borderSides) {
							if (!isSolidBorder(object, side)) continue;
							const surfaceY = surfaceYAt(
								object,
								side,
								oldX + PLAYER_WIDTH / 2,
							);
							if (
								surfaceY !== null &&
								Math.abs(surfaceY - priorFoot) <= 3 &&
								(!priorSupport || surfaceY < priorSupport.y)
							) {
								priorSupport = { object, side, y: surfaceY };
							}
						}
				}

				// Side walls collide at their border line, including when that line is rotated.
				let nextX =
					oldX +
					(mode === "running"
						? physics.direction * runSpeed * speedScale * delta
						: 0);
				let sideHit: { object: GameObject; x: number } | undefined;
				const oldCenterY = oldY + PLAYER_HEIGHT / 2;
				for (const object of objects) {
					const collisionSide: BorderSide =
						physics.direction > 0 ? "left" : "right";
					if (!isSolidBorder(object, collisionSide)) continue;
					const edge = object.edges[collisionSide];
					const minY = Math.min(edge.start.y, edge.end.y),
						maxY = Math.max(edge.start.y, edge.end.y);
					if (maxY < oldY + 3 || minY >= priorFoot) continue;
					const sampleY = Math.max(minY, Math.min(maxY, oldCenterY));
					const borderX = edgeXAtY(edge, sampleY);
					if (borderX === null) continue;
					const crosses =
						physics.direction > 0
							? oldX + PLAYER_WIDTH <= borderX + 1 &&
								nextX + PLAYER_WIDTH >= borderX
							: oldX >= borderX - 1 && nextX <= borderX;
					const alreadyAgainst =
						physics.direction > 0
							? oldX + PLAYER_WIDTH >= borderX - 1 &&
								oldX + PLAYER_WIDTH <= borderX + 2
							: oldX <= borderX + 1 && oldX >= borderX - 2;
					if (
						(crosses || alreadyAgainst) &&
						(!sideHit || (borderX - sideHit.x) * physics.direction < 0)
					) {
						sideHit = { object, x: borderX };
					}
				}
				let stepY: number | null = null;
				if (sideHit) {
					const turns =
						hasTag(sideHit.object, "turn") || isBrownTile(sideHit.object);
					if (priorSupport && nextX !== oldX && !turns) {
						const top = getStepSurface(
							sideHit.object,
							priorFoot,
							nextX + PLAYER_WIDTH / 2,
						);
						if (top !== null) {
							const headSweep = {
								left: Math.min(oldX, nextX) + 1,
								right: Math.max(oldX, nextX) + PLAYER_WIDTH - 1,
								top: top - PLAYER_HEIGHT + 1,
								bottom: oldY,
							};
							if (
								!objects.some(
									(object) =>
										object !== sideHit?.object &&
										borderSides.some(
											(side) =>
												side !== "top" &&
												isSolidBorder(object, side) &&
												borderTouchesRect(object, side, headSweep, 0),
										),
								)
							) {
								stepY = top;
							}
						}
					}
					if (stepY === null) {
						nextX =
							physics.direction > 0 ? sideHit.x - PLAYER_WIDTH : sideHit.x;
						if (turns) physics.direction = physics.direction === 1 ? -1 : 1;
					}
				}
				physics.x = Math.max(0, Math.min(worldWidth - PLAYER_WIDTH, nextX));

				const previousTop = oldY;
				const previousBottom = priorFoot;
				physics.vy += gravity * delta;
				let nextY = oldY + physics.vy * delta;
				let verticalHit = stepY === null ? undefined : sideHit?.object;
				let verticalHitY = stepY ?? undefined;
				const nextCenterX = physics.x + PLAYER_WIDTH / 2;
				const supportDeltaLimit = Math.abs(physics.x - oldX) * 1.75 + 3;
				if (physics.vy >= 0) {
					// Keep grounded runners attached to the same sloped border while they climb or descend it.
					if (priorSupport && stepY === null) {
						const followY = surfaceYAt(
							priorSupport.object,
							priorSupport.side,
							nextCenterX,
						);
						if (
							followY !== null &&
							Math.abs(followY - previousBottom) <= supportDeltaLimit
						) {
							verticalHit = priorSupport.object;
							verticalHitY = followY;
						}
					}
					for (const object of objects)
						for (const side of borderSides) {
							if (!isSolidBorder(object, side)) continue;
							const surfaceY = surfaceYAt(object, side, nextCenterX);
							const crossedSurface =
								surfaceY !== null &&
								previousBottom <= surfaceY + 2 &&
								nextY + PLAYER_HEIGHT >= surfaceY;
							if (
								crossedSurface &&
								(verticalHitY === undefined || surfaceY < verticalHitY)
							) {
								verticalHit = object;
								verticalHitY = surfaceY;
							}
						}
					if (verticalHitY !== undefined) {
						nextY = verticalHitY - PLAYER_HEIGHT;
						physics.vy = 0;
						physics.grounded = true;
						physics.launched = false;
					} else physics.grounded = false;
				} else {
					physics.grounded = false;
					for (const object of objects)
						for (const side of borderSides) {
							// Top edges act as one-way platforms: the runner can jump up through them and land on them.
							if (side === "top") continue;
							if (!isSolidBorder(object, side)) continue;
							const surfaceY = surfaceYAt(object, side, nextCenterX);
							const crossedSurface =
								surfaceY !== null &&
								previousTop >= surfaceY - 1 &&
								nextY <= surfaceY;
							if (
								crossedSurface &&
								(verticalHitY === undefined || surfaceY > verticalHitY)
							) {
								verticalHit = object;
								verticalHitY = surfaceY;
							}
						}
					if (verticalHitY !== undefined) {
						nextY = verticalHitY;
						physics.vy = 0;
					}
				}
				physics.y = nextY;
				if (reducedMotion.matches || !physics.grounded) {
					physics.stairHop = undefined;
				} else if (stepY !== null) {
					const previousHop = physics.stairHop;
					const previousOffset = previousHop
						? getStairHopOffset(previousHop.startOffset, previousHop.elapsed)
						: 0;
					// Animate the sprite only; collisions already use the raised surface.
					physics.stairHop = {
						startOffset: oldY + previousOffset - nextY,
						elapsed: 0,
					};
				} else if (physics.stairHop) {
					physics.stairHop.elapsed += delta;
					if (physics.stairHop.elapsed >= STAIR_HOP_SECONDS)
						physics.stairHop = undefined;
				}

				// Brown blocks launch a trajectory to the middle of the data-jump-th bordered element ahead (default 1, 0 disables).
				const jumpSurface =
					verticalHit &&
					objects.find(
						(object) =>
							hasTag(object, "block") &&
							isSolidBorder(object, "top") &&
							isBrownTile(object) &&
							playerReachedTileMidpoint(
								object,
								physics.x,
								PLAYER_WIDTH,
								physics.direction,
							) &&
							edgeYAtX(object.edges.top, physics.x + PLAYER_WIDTH / 2) !==
								null &&
							Math.abs(
								(edgeYAtX(object.edges.top, physics.x + PLAYER_WIDTH / 2) ??
									0) - (verticalHitY ?? verticalHit.top),
							) < 2 &&
							physics.x + PLAYER_WIDTH > object.left &&
							physics.x < object.right,
					);
				if (
					verticalHit &&
					physics.grounded &&
					jumpSurface &&
					numberParameter(jumpSurface, "jump", 1) >= 1
				) {
					const jumpObject = jumpSurface;
					const playerCenter = physics.x + PLAYER_WIDTH / 2;
					const blocksAhead = numberParameter(jumpObject, "jump", 1);
					const landingObject = objects
						.filter(
							(object) =>
								object !== jumpObject &&
								(isSolidBorder(object, "top") ||
									isSolidBorder(object, "bottom")) &&
								(physics.direction === 1
									? object.left > jumpObject.left
									: object.right < jumpObject.right),
						)
						.sort((a, b) =>
							physics.direction === 1 ? a.left - b.left : b.right - a.right,
						)[Math.floor(blocksAhead) - 1];
					const landingX = landingObject
						? (landingObject.left + landingObject.right) / 2
						: 0;
					const landingSurfaceY = landingObject
						? edgeYAtX(landingObject.edges.top, landingX)
						: null;
					const landing =
						landingObject &&
						landingSurfaceY !== null &&
						(landingX - playerCenter) * physics.direction > 0
							? { object: landingObject, x: landingX, surfaceY: landingSurfaceY }
							: undefined;
					if (landing) {
						const horizontalSpeed = Math.max(1, runSpeed * physics.speedScale);
						const flightTime =
							Math.abs(landing.x - playerCenter) / horizontalSpeed;
						const jumpSourceY =
							edgeYAtX(jumpObject.edges.top, playerCenter) ?? jumpObject.top;
						const verticalDifference = landing.surfaceY - jumpSourceY;
						const initialJumpVelocity =
							(gravity * flightTime) / 2 - verticalDifference / flightTime;
						if (
							flightTime > 0 &&
							initialJumpVelocity > 0 &&
							initialJumpVelocity < gravity * flightTime
						) {
							physics.vy = -initialJumpVelocity;
							physics.grounded = false;
							physics.launched = true;
						}
					}
				}

				const playerRect = {
					left: physics.x,
					top: physics.y,
					right: physics.x + PLAYER_WIDTH,
					bottom: physics.y + PLAYER_HEIGHT,
				};
				const currentContacts = new Set<string>();
				const entered: GameObject[] = [];
				let hazardHit = false;
				const enteredTriggers: GameObject[] = [];
				for (const object of objects) {
					if (collectedRef.current.has(object.id)) continue;
					const solidBorderContact = borderSides.some(
						(side) =>
							isSolidBorder(object, side) &&
							borderTouchesRect(object, side, playerRect),
					);
					const isPortalGround = object.element.matches(PORTAL_GROUND_SELECTOR);
					const isTeleportStart =
						object.tags.has("teleport") && object.tags.has("start");
					const isTrigger =
						hasTag(
							object,
							"trigger",
							"pickable",
							"enemy",
							"health",
							"gem",
							"spike",
							"hazard",
							"portal",
							"exit",
						) || isTeleportStart;
					const isPortal = hasTag(object, "portal", "exit");
					const isSpike = object.tags.has("spike");
					const playerCenter = {
						x: physics.x + PLAYER_WIDTH / 2,
						y: physics.y + PLAYER_HEIGHT / 2,
					};
					const portalCenterContact = isPortalGround
						? playerReachedPortalGround(
								object,
								playerCenter.x,
								solidBorderContact,
							)
						: playerCenter.x >= object.left &&
							playerCenter.x <= object.right &&
							playerCenter.y >= object.top &&
							playerCenter.y <= object.bottom;
					const reachedActionPoint = playerReachedTileMidpoint(
						object,
						physics.x,
						PLAYER_WIDTH,
						physics.direction,
					);
					const isGemPickup =
						hasTag(object, "gem", "pickable") &&
						!hasTag(
							object,
							"health",
							"enemy",
							"spike",
							"hazard",
							"portal",
							"exit",
						);
					const overlaps = isTeleportStart
						? solidBorderContact && reachedActionPoint
						: isPortal
							? portalCenterContact
							: isSpike
								? spikeBoxesOverlap(playerRect, object)
							: isGemPickup
								? pickupBoxesOverlap(playerRect, object)
								: isTrigger
									? boxesOverlap(playerRect, object) && reachedActionPoint
									: hasSolidBorder(object)
										? solidBorderContact
										: false;
					const isGameContact =
						hasSolidBorder(object) ||
						hasTag(
							object,
							"trigger",
							"pickable",
							"enemy",
							"health",
							"gem",
							"spike",
							"hazard",
							"portal",
							"exit",
						) ||
						isTeleportStart;
					if (!overlaps || !isGameContact) continue;
					currentContacts.add(object.id);
					if (!priorContactsRef.current.has(object.id)) {
						entered.push(object);
						if (isTrigger) enteredTriggers.push(object);
					}
				}
				const eventMessages: string[] = [];
				for (const object of enteredTriggers) {
					if (object.tags.has("teleport") && object.tags.has("start")) {
						const destination = findTeleportDestination(object, allObjects);
						if (
							destination &&
							!teleportRef.current &&
							canTeleportTo(destination)
						) {
							teleportRef.current = {
								start: object,
								destination,
								elapsed: 0,
								moved: false,
							};
							eventMessages.push(
								`Teleported from ${object.label} to ${destination.label}`,
							);
						}
					} else if (
						hasTag(object, "gem", "pickable") &&
						!hasTag(
							object,
							"health",
							"enemy",
							"spike",
							"hazard",
							"portal",
							"exit",
						)
					) {
						const alreadyCollected = collectedRef.current.has(object.id);
						collectedRef.current.add(object.id);
						collectedGemsRef.current.add(object.id);
						if (!alreadyCollected)
							gemsRef.current += numberParameter(object, "value", 1);
						setGems(gemsRef.current);
						// Hide only the pickup art; the ground tile stays solid and visible.
						const collectedArt =
							object.element.querySelector<HTMLElement>(":scope > .tile-art") ??
							object.element;
						collectedArt.dataset.runnerCollected = "true";
						collectedArt.dataset.runnerPreviousVisibility =
							collectedArt.style.visibility;
						collectedArt.style.visibility = "hidden";
						eventMessages.push(`Picked up ${object.label}`);
					} else if (hasTag(object, "health")) {
						if (!collectedRef.current.has(object.id)) {
							collectedRef.current.add(object.id);
							livesRef.current = Math.min(
								options.maxLives,
								livesRef.current + numberParameter(object, "amount", 1),
							);
							setLives(livesRef.current);
							// Hide only the pickup art; the ground tile stays solid and visible.
							const collectedArt =
								object.element.querySelector<HTMLElement>(":scope > .tile-art") ??
								object.element;
							collectedArt.dataset.runnerCollected = "true";
							collectedArt.dataset.runnerPreviousVisibility =
								collectedArt.style.visibility;
							collectedArt.style.visibility = "hidden";
							eventMessages.push(`Health restored by ${object.label}`);
						}
					} else if (hasTag(object, "enemy", "spike", "hazard")) {
						livesRef.current = remainingLivesAfterHazard(
							livesRef.current,
							numberParameter(object, "damage", 1),
							object.tags.has("spike"),
						);
						setLives(livesRef.current);
						hazardHit = true;
						if (livesRef.current > 0) {
							physics.x = Math.max(0, physics.x - physics.direction * 80);
							const knockbackHeight = Math.max(
								0,
								numberParameter(object, "knockbackHeight", 30),
							);
							physics.vy = -Math.sqrt(2 * gravity * knockbackHeight);
							physics.grounded = false;
							physics.launched = true;
						} else physics.vy = 0;
						const hazardKind = ["spike", "enemy", "hazard"].find((tag) =>
							hasTag(object, tag),
						);
						deathCauseRef.current = `Hit a ${hazardKind} on ${object.label}`;
						setDeathCause(deathCauseRef.current);
						eventMessages.push(
							`Damage from ${object.label} (${livesRef.current} hearts remain)`,
						);
					} else if (hasTag(object, "portal", "exit")) {
						if (modeRef.current === "running") {
							modeRef.current = "win";
							winStartedRef.current = now;
							winStoppedRef.current = false;
							const configWinDuration =
								gameObjectsConfig.gameobjects.portal?.parameters?.winDuration
									?.default;
							winDurationRef.current = Math.max(
								WIN_PRESENTATION_DELAY,
								numberParameter(
									object,
									"winDuration",
									typeof configWinDuration === "number"
										? configWinDuration
										: WIN_PRESENTATION_DELAY,
								),
							);
							setRunMode("win");
							setComplete(true);
							if (winOverlayTimerRef.current !== null)
								window.clearTimeout(winOverlayTimerRef.current);
							winOverlayTimerRef.current = window.setTimeout(
								() => {
									setEndOverlay("win");
									winOverlayTimerRef.current = null;
								},
								adminPreview ? 0 : WIN_SCREEN_DELAY,
							);
							const elapsedSeconds = Math.max(
								0,
								(elapsedBeforeSegmentRef.current +
									now -
									runSegmentStartedAtRef.current) /
									1000,
							);
							setSeconds(elapsedSeconds);
							const score = calculateWinScore(
								level,
								sourceForScoringRef.current,
								elapsedSeconds,
								collectedGemsRef.current.size,
								totalGems,
							);
							setWinScore(score);
							setWinRejections(restrictionViolationsRef.current);
							if (!playbackOnly && !restrictionViolationsRef.current.length)
								recordLevelProgress(locale, level.levelId, score.total);
							eventMessages.push(`Exit reached at ${object.label}`);
						}
					}
				}
				if (entered.length) {
					eventMessages.unshift(
						`Contact: ${entered.map((object) => object.label).join(", ")}`,
					);
				}
				if (eventMessages.length) setMessage(eventMessages.join(" · "));
				if (livesRef.current <= 0 && modeRef.current === "running") {
					modeRef.current = "paused";
					setRunMode("paused");
					const cause = deathCauseRef.current;
					setMessage(
						cause ? `You ran out of lives. ${cause}.` : "You ran out of lives.",
					);
					if (hazardHit) {
						dyingRef.current = true;
						setPlayerAnimation("die.gif", true);
						if (winOverlayTimerRef.current !== null)
							window.clearTimeout(winOverlayTimerRef.current);
						winOverlayTimerRef.current = window.setTimeout(() => {
							setEndOverlay("death");
							winOverlayTimerRef.current = null;
						}, DEATH_SCREEN_DELAY);
					} else setEndOverlay("death");
				}
				priorContactsRef.current = currentContacts;

				const killZone = objects.find((object) => hasTag(object, "kill-zone"));
				if (killZone && physics.y > killZone.top) {
					if (modeRef.current === "running") {
						livesRef.current = Math.max(0, livesRef.current - 1);
						setLives(livesRef.current);
						setMessage(
							`The runner fell without a solid border. ${livesRef.current} hearts remain.`,
						);
						setEndOverlay("death");
					}
					if (modeRef.current === "running") {
						modeRef.current = "paused";
						setRunMode("paused");
					}
				}
			};
			let teleportScale = 1;
			let cameraX = physics.x;
			let fireScale = 0;
			let fireX = 0;
			let fireY = 0;
			let fireRotation = "";
			const teleport = teleportRef.current;
			if (teleport && modeRef.current === "running") {
				// Physics and collisions stay paused until the transition ends.
				const animated = !reducedMotion.matches;
				const outEnd = animated ? TELEPORT_PLAYER_OUT_MS : 0;
				const travelMs = Math.min(
					TELEPORT_MAX_TRAVEL_MS,
					Math.max(
						TELEPORT_MIN_TRAVEL_MS,
						Math.abs(
							(teleport.destination.left + teleport.destination.right) / 2 -
								(teleport.start.left + teleport.start.right) / 2,
						) / TELEPORT_FIRE_SPEED,
					),
				);
				const travelEnd = outEnd + (animated ? travelMs : 0);
				const fadeEnd = travelEnd + (animated ? TELEPORT_FIRE_OUT_MS : 0);
				const duration = fadeEnd + (animated ? TELEPORT_PLAYER_IN_MS : 0);
				teleport.elapsed += frameDelta * 1000 * gameSpeed;
				const t = teleport.elapsed;
				if (!teleport.moved && t >= travelEnd) {
					teleport.moved = teleportPlayerTo(
						physics,
						teleport.destination,
						PLAYER_WIDTH,
						PLAYER_HEIGHT,
					);
					if (!teleport.moved) teleport.elapsed = duration;
					// cameraX was read before the move; keep it on the destination.
					else cameraX = physics.x;
				}
				if (teleport.elapsed >= duration) teleportRef.current = null;
				else if (animated) {
					const { start, destination } = teleport;
					const startX = (start.left + start.right) / 2;
					const startY = start.top - TELEPORT_ARC_CENTER_OFFSET;
					const endX = (destination.left + destination.right) / 2;
					const endY = destination.top - TELEPORT_PAD_HOVER_OFFSET;
					// The artwork faces right; mirror it for leftward flights so it stays upright.
					const dx = endX - startX;
					const dy = endY - startY;
					fireRotation =
						dx < 0
							? `rotate(${Math.atan2(-dy, -dx)}rad) scaleX(-1)`
							: `rotate(${Math.atan2(dy, dx)}rad)`;
					if (t < outEnd) {
						teleportScale = 1 - t / outEnd;
						fireScale = t / outEnd;
						fireX = startX;
						fireY = startY;
					} else if (t < travelEnd) {
						teleportScale = 0;
						const progress = (t - outEnd) / travelMs;
						const eased = progress * progress * (3 - 2 * progress);
						fireX = startX + (endX - startX) * eased;
						fireY = startY + (endY - startY) * eased;
						fireScale = 1 + 0.3 * Math.sin(progress * Math.PI * 6);
						cameraX = fireX;
					} else if (t < fadeEnd) {
						teleportScale = 0;
						fireScale = 1 - (t - travelEnd) / TELEPORT_FIRE_OUT_MS;
						fireX = endX;
						fireY = endY;
					} else {
						teleportScale = (t - fadeEnd) / TELEPORT_PLAYER_IN_MS;
					}
				}
			}
			if (fireballRef.current) {
				const fire = fireballRef.current;
				const visible = fireScale > 0;
				fire.style.visibility = visible ? "visible" : "hidden";
				if (visible) {
					fire.style.transform = `translate3d(${fireX - FIREBALL_WIDTH / 2}px, ${fireY - FIREBALL_HEIGHT / 2}px, 0) scale(${fireScale}) ${fireRotation}`;
					fire.style.opacity = String(Math.min(1, fireScale));
				}
			}
			// Scale simulation time, not just running velocity, to preserve jumps.
			const simulationSteps = Math.ceil(gameSpeed);
			for (
				let substep = 0;
				substep < simulationSteps &&
				modeRef.current === "running" &&
				!teleportRef.current;
				substep++
			) {
				advancePhysics((frameDelta * gameSpeed) / simulationSteps);
			}

			const modeNow = modeRef.current;
			const stairHop =
				(modeNow === "running" || modeNow === "paused") &&
				!reducedMotion.matches
					? physics.stairHop
					: undefined;
			const nextMotion: MotionState =
				modeNow === "win" && !winStoppedRef.current
					? "win"
					: modeNow === "running"
						? physics.launched
							? "jump"
							: physics.grounded && stoppedOnRedGround && !stairHop
								? "idle"
								: "run"
						: "idle";
			if (nextMotion !== motionRef.current) {
				motionRef.current = nextMotion;
				setMotion(nextMotion);
			}
			if (playerRef.current) {
				const spriteY =
					physics.y +
					(stairHop
						? getStairHopOffset(stairHop.startOffset, stairHop.elapsed)
						: 0);
				playerRef.current.style.transform = `translate3d(${physics.x}px, ${spriteY}px, 0) scaleX(${physics.direction}) scale(${Math.max(0, teleportScale)})`;
				playerRef.current.style.opacity = String(Math.max(0, teleportScale));
				playerRef.current.dataset.motion = nextMotion;
			}
			const imageName = dyingRef.current
				? "die.gif"
				: nextMotion === "win"
					? "win.gif"
					: nextMotion === "jump" || nextMotion === "run"
						? "run.gif"
						: "idle.gif";
			setPlayerAnimation(imageName);
			if (
				modeRef.current === "running" &&
				viewportRef.current &&
				!worldPanRef.current?.dragged
			) {
				const view = viewportRef.current;
				const targetScroll = Math.max(
					0,
					Math.min(
						worldWidth - view.clientWidth,
						cameraX - view.clientWidth * 0.34,
					),
				);
				// Keep the runner at a steady screen position once the camera starts following.
				// Easing scrollLeft made the runner appear to decelerate despite constant world speed.
				if (Math.abs(view.scrollLeft - targetScroll) > 0.5) {
					// Ease toward the fire ball so long teleports pan smoothly.
					view.scrollLeft = teleportRef.current
						? view.scrollLeft +
							(targetScroll - view.scrollLeft) * Math.min(1, frameDelta * 8)
						: targetScroll;
					applyParallax(stageCanvasRef.current, view.scrollLeft);
				}
			}
			if (modeRef.current === "running" && now - lastTimerRef.current >= 50) {
				setSeconds(
					(elapsedBeforeSegmentRef.current +
						now -
						runSegmentStartedAtRef.current) /
						1000,
				);
				lastTimerRef.current = now;
			}
			frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
		return () => cancelAnimationFrame(frame);
	}, [
		gameObjectsConfig,
		level.levelId,
		level.options,
		level.scoring,
		level.restrictions,
		setPlayerAnimation,
		highlightSolidBorders,
		highlightTiles,
		speedMultiplier,
		gameSpeed,
		worldWidth,
	]);

	useEffect(() => {
		const viewport = viewportRef.current;
		if (!viewport) return;
		const measure = () => setVisibleWorldWidth(viewport.clientWidth);
		const handleScroll = () => {
			applyParallax(stageCanvasRef.current, viewport.scrollLeft);
			setScrollPosition(viewport.scrollLeft);
		};
		measure();
		viewport.addEventListener("scroll", handleScroll, { passive: true });
		const resizeObserver = new ResizeObserver(measure);
		resizeObserver.observe(viewport);
		handleScroll();
		return () => {
			viewport.removeEventListener("scroll", handleScroll);
			resizeObserver.disconnect();
		};
	}, [level.levelId]);

	const startRun = () => {
		if (runBlockers.length && !embedOnly) {
			setMessage(`Fix the level restrictions first: ${runBlockers.join(" ")}`);
			return;
		}
		if (runMode !== "ready" && runMode !== "complete") return;
		const spawn = getSpawnPhysics(
			frameRef.current?.contentDocument?.querySelector<HTMLElement>(
				"main.level",
			) ?? null,
			gameObjectsConfig,
		);
		if (!spawn) {
			setMessage(
				'Cannot start this level: add a ground block with id="start".',
			);
			return;
		}
		physicsRef.current = spawn;
		frameRef.current?.contentDocument
			?.querySelectorAll<HTMLElement>("[data-runner-collected]")
			.forEach((element) => {
				element.style.visibility =
					element.dataset.runnerPreviousVisibility ?? "";
				delete element.dataset.runnerCollected;
				delete element.dataset.runnerPreviousVisibility;
			});
		priorContactsRef.current.clear();
		collectedRef.current.clear();
		collectedGemsRef.current.clear();
		setWinScore(null);
		setWinRejections([]);
		setGems(0);
		gemsRef.current = 0;
		const initialLives =
			level.options.maxLives -
			(level.levelId === "01-06-health-pickup" ? 1 : 0);
		setLives(initialLives);
		livesRef.current = initialLives;
		setSeconds(0);
		elapsedBeforeSegmentRef.current = 0;
		runSegmentStartedAtRef.current = performance.now();
		lastTimerRef.current = runSegmentStartedAtRef.current;
		setComplete(false);
		setEndOverlay(null);
		dyingRef.current = false;
		teleportRef.current = null;
		deathCauseRef.current = "";
		setDeathCause("");
		if (winOverlayTimerRef.current !== null)
			window.clearTimeout(winOverlayTimerRef.current);
		winOverlayTimerRef.current = null;
		setRunMode("running");
		modeRef.current = "running";
		setMessage("Running. Solid borders and trigger bounds are active.");
	};
	const savePlayerPreferences = async () => {
		const next = { ...preferences, name: preferences.name.trim() };
		setPreferences(next);
		try {
			await persistPlayerPreferences(next, locale);
			setPreferencesSaved(true);
			setWelcomeOpen(false);
			setWelcomeCompleted(true);
			setMessage("Your game preferences are saved.");
		} catch {
			setPreferencesSaved(false);
			setMessage("Game preferences could not be saved. Please try again.");
		}
	};

	const pauseRun = () => {
		if (runMode !== "running") return;
		const now = performance.now();
		elapsedBeforeSegmentRef.current += now - runSegmentStartedAtRef.current;
		setSeconds(elapsedBeforeSegmentRef.current / 1000);
		setRunMode("paused");
		modeRef.current = "paused";
		setMotion("idle");
		motionRef.current = "idle";
		setPlayerAnimation("idle.gif", true);
		setMessage("Paused. Resume to continue from here, or reset the level.");
	};

	const resumeRun = () => {
		if (runMode !== "paused" || livesRef.current <= 0) return;
		runSegmentStartedAtRef.current = performance.now();
		lastTimerRef.current = runSegmentStartedAtRef.current;
		setRunMode("running");
		modeRef.current = "running";
		setMessage("Resumed. Keep going!");
	};

	const resetRun = () => {
		if (winOverlayTimerRef.current !== null)
			window.clearTimeout(winOverlayTimerRef.current);
		winOverlayTimerRef.current = null;
		dyingRef.current = false;
		teleportRef.current = null;
		deathCauseRef.current = "";
		setDeathCause("");
		frameRef.current?.contentDocument
			?.querySelectorAll<HTMLElement>("[data-runner-collected]")
			.forEach((element) => {
				element.style.visibility =
					element.dataset.runnerPreviousVisibility ?? "";
				delete element.dataset.runnerCollected;
				delete element.dataset.runnerPreviousVisibility;
			});
		priorContactsRef.current.clear();
		collectedRef.current.clear();
		collectedGemsRef.current.clear();
		setGems(0);
		gemsRef.current = 0;
		const initialLives =
			level.options.maxLives -
			(level.levelId === "01-06-health-pickup" ? 1 : 0);
		setLives(initialLives);
		livesRef.current = initialLives;
		setSeconds(0);
		elapsedBeforeSegmentRef.current = 0;
		runSegmentStartedAtRef.current = 0;
		setComplete(false);
		setEndOverlay(null);
		setWinScore(null);
		setWinRejections([]);
		const spawn = getSpawnPhysics(
			frameRef.current?.contentDocument?.querySelector<HTMLElement>(
				"main.level",
			) ?? null,
			gameObjectsConfig,
		);
		physicsRef.current = spawn ?? {
			x: 0,
			y: 0,
			vy: 0,
			direction: 1,
			grounded: false,
			launched: false,
			speedScale: 1,
		};
		setRunMode("ready");
		modeRef.current = "ready";
		setMotion("idle");
		motionRef.current = "idle";
		setPlayerAnimation("idle.gif", true);
		if (viewportRef.current) viewportRef.current.scrollLeft = 0;
		setMessage(
			spawn
				? "Level reset. Press Run to begin."
				: 'Level reset. Add a ground block with id="start" before running.',
		);
	};

	useEffect(() => {
		if (!autoRun || !frameReady) return;
		let timer: number | undefined;
		if (runMode === "ready" && !complete)
			timer = window.setTimeout(startRun, 300);
		else if (runMode === "complete" || runMode === "paused")
			timer = window.setTimeout(resetRun, repeatDelayMs);
		return () => {
			if (timer !== undefined) window.clearTimeout(timer);
		};
	}, [autoRun, complete, frameReady, repeatDelayMs, runMode]);

	const startWorldPan = useCallback(
		(event: PointerEvent, captureTarget?: Element, fromFrame = false) => {
			if (event.pointerType === "mouse" && event.button !== 0) return;
			const viewport = viewportRef.current;
			if (!viewport) return;
			worldPanRef.current = {
				pointerId: event.pointerId,
				startX: event.screenX,
				startY: event.clientY,
				startScroll: viewport.scrollLeft,
				dragged: false,
				captureTarget,
				fromFrame,
			};
			captureTarget?.setPointerCapture(event.pointerId);
		},
		[],
	);

	const beginWorldPan = (event: ReactPointerEvent<HTMLDivElement>) => {
		startWorldPan(event.nativeEvent, event.currentTarget);
	};

	const moveWorldPanPointer = useCallback((event: PointerEvent) => {
		const pan = worldPanRef.current;
		const viewport = viewportRef.current;
		if (!pan || pan.pointerId !== event.pointerId || !viewport) return;
		const delta = event.screenX - pan.startX;
		if (!pan.dragged && Math.abs(delta) > 3) {
			pan.dragged = true;
			setIsPanningWorld(true);
		}
		if (pan.dragged) {
			event.preventDefault();
			viewport.scrollLeft = pan.startScroll - delta;
		}
	}, []);

	const moveWorldPan = (event: ReactPointerEvent<HTMLDivElement>) => {
		moveWorldPanPointer(event.nativeEvent);
	};

	const endWorldPanPointer = useCallback(
		(event: PointerEvent, selectWorld: boolean) => {
			const pan = worldPanRef.current;
			if (pan?.pointerId !== event.pointerId) return;
			worldPanRef.current = null;
			setIsPanningWorld(false);
			if (pan.captureTarget?.hasPointerCapture(event.pointerId))
				pan.captureTarget.releasePointerCapture(event.pointerId);
			if (
				selectWorld &&
				!playbackOnly &&
				!embedOnly &&
				event.type === "pointerup" &&
				!pan.dragged &&
				Math.hypot(event.screenX - pan.startX, event.clientY - pan.startY) <= 3
			) {
				const frame = frameRef.current;
				if (frame) {
					const rect = frame.getBoundingClientRect();
					const definitions = worldDefinitionsRef.current;
					const element = worldElementAtPoint(
						frame.contentDocument,
						definitions,
						event.clientX - rect.left,
						event.clientY - rect.top,
					);
					setWorldSelection(
						element
							? {
								levelId: level.levelId,
								source: html,
								index: Array.from(definitions.keys()).indexOf(element),
							}
							: null,
					);
				}
			}
			const viewport = viewportRef.current;
			if (pan.dragged && modeRef.current === "running" && viewport) {
				const targetScroll = Math.max(
					0,
					Math.min(
						worldWidth - viewport.clientWidth,
						physicsRef.current.x - viewport.clientWidth * 0.34,
					),
				);
				viewport.scrollLeft = targetScroll;
			}
		},
		[embedOnly, html, level.levelId, playbackOnly, worldWidth],
	);

	const endWorldPan = (event: ReactPointerEvent<HTMLDivElement>) => {
		endWorldPanPointer(event.nativeEvent, true);
	};

	useEffect(() => {
		if (!frameReady) return;
		const frameWindow = frameRef.current?.contentWindow;
		if (!frameWindow) return;
		const beginFramePan = (event: PointerEvent) => {
			const target = event.target;
			if (
				adminPreview &&
				target &&
				"nodeType" in target &&
				target.nodeType === 1 &&
				(target as Element).closest("[data-admin-index]")
			)
				return;
			startWorldPan(event, undefined, true);
		};
		const moveFramePan = (event: PointerEvent) => {
			const pan = worldPanRef.current;
			if (!pan?.fromFrame) return;
			moveWorldPanPointer(event);
			if (pan.dragged) event.stopPropagation();
		};
		const endFramePan = (event: PointerEvent) => {
			const pan = worldPanRef.current;
			if (!pan?.fromFrame) return;
			if (pan.dragged) {
				event.preventDefault();
				event.stopPropagation();
			}
			endWorldPanPointer(event, false);
		};
		const moveFramePanFromParent = (event: PointerEvent) => {
			const pan = worldPanRef.current;
			if (!pan?.fromFrame) return;
			moveWorldPanPointer(event);
			if (pan.dragged) {
				event.preventDefault();
				event.stopPropagation();
			}
		};
		const endFramePanFromParent = (event: PointerEvent) => {
			const pan = worldPanRef.current;
			if (!pan?.fromFrame) return;
			if (pan.dragged) {
				event.preventDefault();
				event.stopPropagation();
			}
			endWorldPanPointer(event, false);
		};
		frameWindow.addEventListener("pointerdown", beginFramePan, true);
		frameWindow.addEventListener("pointermove", moveFramePan, true);
		frameWindow.addEventListener("pointerup", endFramePan, true);
		frameWindow.addEventListener("pointercancel", endFramePan, true);
		window.addEventListener("pointermove", moveFramePanFromParent, true);
		window.addEventListener("pointerup", endFramePanFromParent, true);
		window.addEventListener("pointercancel", endFramePanFromParent, true);
		return () => {
			frameWindow.removeEventListener("pointerdown", beginFramePan, true);
			frameWindow.removeEventListener("pointermove", moveFramePan, true);
			frameWindow.removeEventListener("pointerup", endFramePan, true);
			frameWindow.removeEventListener("pointercancel", endFramePan, true);
			window.removeEventListener("pointermove", moveFramePanFromParent, true);
			window.removeEventListener("pointerup", endFramePanFromParent, true);
			window.removeEventListener("pointercancel", endFramePanFromParent, true);
		};
	}, [
		adminPreview,
		endWorldPanPointer,
		frameReady,
		moveWorldPanPointer,
		startWorldPan,
	]);
	const scrollMaximum = Math.max(0, worldWidth - visibleWorldWidth);
	const scrollbarThumbWidth =
		worldWidth > 0
			? Math.min(100, Math.max(18, (visibleWorldWidth / worldWidth) * 100))
			: 100;
	const scrollbarThumbLeft =
		scrollMaximum > 0
			? Math.min(1, scrollPosition / scrollMaximum) *
				(100 - scrollbarThumbWidth)
			: 0;

	const jumpToScrollbarPosition = (
		event: ReactPointerEvent<HTMLDivElement>,
	) => {
		if (
			event.target !== event.currentTarget ||
			!scrollbarRef.current ||
			!viewportRef.current
		)
			return;
		const track = scrollbarRef.current;
		const trackRect = track.getBoundingClientRect();
		const thumbWidth =
			track.querySelector<HTMLElement>("[role=slider]")?.getBoundingClientRect()
				.width ?? 0;
		const availableTrack = Math.max(1, trackRect.width - thumbWidth);
		const thumbLeft = Math.max(
			0,
			Math.min(availableTrack, event.clientX - trackRect.left - thumbWidth / 2),
		);
		viewportRef.current.scrollLeft =
			(thumbLeft / availableTrack) * scrollMaximum;
	};

	const beginScrollbarThumbDrag = (
		event: ReactPointerEvent<HTMLDivElement>,
	) => {
		event.preventDefault();
		event.stopPropagation();
		scrollbarThumbDragRef.current = {
			pointerId: event.pointerId,
			startX: event.clientX,
			startScroll: viewportRef.current?.scrollLeft ?? 0,
		};
		event.currentTarget.setPointerCapture(event.pointerId);
	};

	const moveScrollbarThumbDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
		const drag = scrollbarThumbDragRef.current;
		const track = scrollbarRef.current;
		const thumb = event.currentTarget;
		if (
			!drag ||
			drag.pointerId !== event.pointerId ||
			!track ||
			!viewportRef.current
		)
			return;
		const availableTrack = Math.max(1, track.clientWidth - thumb.clientWidth);
		const scrollDelta =
			((event.clientX - drag.startX) / availableTrack) * scrollMaximum;
		viewportRef.current.scrollLeft = Math.max(
			0,
			Math.min(scrollMaximum, drag.startScroll + scrollDelta),
		);
	};

	const endScrollbarThumbDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
		if (scrollbarThumbDragRef.current?.pointerId !== event.pointerId) return;
		scrollbarThumbDragRef.current = null;
		if (event.currentTarget.hasPointerCapture(event.pointerId))
			event.currentTarget.releasePointerCapture(event.pointerId);
	};

	const handleScrollbarKeyDown = (
		event: ReactKeyboardEvent<HTMLDivElement>,
	) => {
		const viewport = viewportRef.current;
		if (!viewport) return;
		if (event.key === "ArrowRight")
			viewport.scrollLeft = Math.min(scrollMaximum, viewport.scrollLeft + 80);
		else if (event.key === "ArrowLeft")
			viewport.scrollLeft = Math.max(0, viewport.scrollLeft - 80);
		else if (event.key === "Home") viewport.scrollLeft = 0;
		else if (event.key === "End") viewport.scrollLeft = scrollMaximum;
		else return;
		event.preventDefault();
	};

	const handleEditorChange = (tab: EditorTab, value: string) => {
		(tab === "html" ? setHtml : setCss)(value);
		if (playbackOnly || embedOnly || adminPreview) return;
		const solution = {
			html: tab === "html" ? value : html,
			css: tab === "css" ? value : css,
		};
		saveCampaignSolution(locale, level.levelId, solution);
	};
	const isEditorReadOnly = (tab: EditorTab) =>
		tab === "html"
			? level.restrictions.readonlyHtml === true
			: level.restrictions.readonlyCss === true;
	const renderMonaco = (tab: EditorTab) => (
		<div className={styles.monacoPlayer}>
			{isEditorReadOnly(tab) && (
				<div className={styles.readOnlyNotice} role="status">
					{tab.toUpperCase()} is read-only for this level.
				</div>
			)}
			<div className={styles.monacoReadOnlySurface}>
				<RestrictedCodeEditor
					key={`${level.levelId}-${tab}`}
					path={`inmemory://gem-runner-play/${level.levelId}/${tab}.${tab}`}
					language={tab}
					restrictions={level.restrictions}
					value={tab === "html" ? html : css}
					onChange={(value) => handleEditorChange(tab, value)}
					readOnly={isEditorReadOnly(tab)}
				/>
			</div>
		</div>
	);
	const pinSplit = cssPinned;
	const nextCampaignLevel = nextVisibleLevel(navigationLevels, level.levelId);
	const statusMessage = restrictionWarnings.length
		? `${complete && restrictionViolations.length ? "This solution is not accepted. " : ""}${restrictionWarnings.join(" ")} ${message}`
		: message;
	const viewportStyle = {
		"--world-width": `${worldWidth}px`,
		"--sky-shift": `${scrollPosition * 0.94}px`,
		"--far-shift": `${scrollPosition * 0.78}px`,
		"--near-shift": `${scrollPosition * 0.55}px`,
	} as CSSProperties;
	const playbackControls = (
		<section
			className={`${styles.playbackControls} ${adminPreview ? styles.adminPreviewPlaybackControls : ""}`}
			aria-label="Level play controls"
		>
			<GameRunControls
				runMode={runMode}
				complete={complete}
				disabled={runBlockers.length > 0}
				canResume={lives > 0}
				showReset={adminPreview}
				playLabel={adminPreview ? adminPlayLabel : undefined}
				onRun={startRun}
				onPause={pauseRun}
				onResume={resumeRun}
				onReset={resetRun}
			/>
		</section>
	);

	return (
		<main
			className={`${styles.gamePage} ${playbackOnly ? styles.playbackOnlyPage : ""} ${embedOnly ? styles.worldEmbedPage : ""} ${adminPreview ? styles.adminPreviewPage : ""}`}
			style={{ "--world-height": `${RUNNER_WORLD_HEIGHT}px` } as CSSProperties}
		>
			<div
				className={`${styles.gameFrame} ${playbackOnly ? styles.playbackOnlyFrame : ""} ${embedOnly ? styles.worldEmbedFrame : ""} ${maximized && !playbackOnly && !adminPreview ? styles.gameFrameMaximized : ""}`}
			>
				{playbackOnly && !embedOnly && !adminPreview ? (
					<header className={styles.playbackHud}>
						<strong>{level.title}</strong>
						<span>{gems} gems</span>
						<span>
							{"♥".repeat(lives)} {lives}
						</span>
						<span>{formatRunTime(seconds)}</span>
					</header>
				) : null}

				<section
					className={styles.gameStageSection}
					aria-label="Playable level"
					data-tour="world"
				>
					{!embedOnly && (
						<div className={styles.worldHud}>
							{(!playbackOnly || adminPreview) && (
								<div className={styles.worldHudGroup}>
									<div className={styles.worldHudStat} aria-label={`${lives} lives remaining`}>
										<span className={styles.hearts} aria-hidden="true">
											{Array.from({ length: level.options.maxLives }, (_, index) => (
												<span key={index} className={index < lives ? styles.heart : styles.heartLost}>♥</span>
											))}
										</span>
										<span>{lives}</span>
									</div>
									<div className={styles.worldHudStat}>
										<img src={withContentVersion(`${ASSET_BASE}/gem.png`, level.contentVersion)} alt="" />
										<span>{gems} gems</span>
									</div>
								</div>
							)}
							<div className={styles.stageToolbar}>
								<button
									type="button"
									className={styles.scrollArrow}
									aria-label="Scroll left"
									onClick={() =>
										viewportRef.current?.scrollBy({
											left: -220,
											behavior: "smooth",
										})
									}
								>
									‹
								</button>
								<div
									className={styles.scrollTrack}
									ref={scrollbarRef}
									role="group"
									onPointerDown={jumpToScrollbarPosition}
									aria-label="World scroll position"
								>
									<div
										className={styles.scrollThumb}
										role="slider"
										aria-label="Scroll level"
										aria-orientation="horizontal"
										aria-valuemin={0}
										aria-valuemax={scrollMaximum}
										aria-valuenow={Math.round(scrollPosition)}
										aria-valuetext={`${Math.round(scrollPosition)} of ${scrollMaximum} pixels`}
										tabIndex={0}
										style={{
											width: `${scrollbarThumbWidth}%`,
											left: `${scrollbarThumbLeft}%`,
										}}
										onPointerDown={beginScrollbarThumbDrag}
										onPointerMove={moveScrollbarThumbDrag}
										onPointerUp={endScrollbarThumbDrag}
										onPointerCancel={endScrollbarThumbDrag}
										onKeyDown={handleScrollbarKeyDown}
									/>
								</div>
								<button
									type="button"
									className={styles.scrollArrow}
									aria-label="Scroll right"
									onClick={() =>
										viewportRef.current?.scrollBy({
											left: 220,
											behavior: "smooth",
										})
									}
								>
									›
								</button>
							</div>
							{(!playbackOnly || adminPreview) && runMode !== "ready" && <div className={styles.worldHudStat} aria-label={`Elapsed time ${formatRunTime(seconds)}`}>◷ {formatRunTime(seconds)}</div>}
						</div>
					)}
					<div
						className={styles.stageViewport}
						ref={viewportRef}
						data-panning={isPanningWorld}
						onPointerDown={beginWorldPan}
						onPointerMove={moveWorldPan}
						onPointerUp={endWorldPan}
						onPointerCancel={endWorldPan}
					>
						<div
							ref={stageCanvasRef}
							className={styles.stageCanvas}
							data-background={showBackground}
							style={viewportStyle}
						>
							{showBackground && (
								<>
									<img
										className={`${styles.parallax} ${styles.sky}`}
										src={withContentVersion(
											`${ASSET_BASE}/bg-3.png`,
											level.contentVersion,
										)}
										alt=""
									/>
									<img
										className={`${styles.parallax} ${styles.far}`}
										src={withContentVersion(
											`${ASSET_BASE}/bg-2.png`,
											level.contentVersion,
										)}
										alt=""
									/>
									<img
										className={`${styles.parallax} ${styles.near}`}
										src={withContentVersion(
											`${ASSET_BASE}/bg-1.png`,
											level.contentVersion,
										)}
										alt=""
									/>
								</>
							)}
							<iframe
								ref={frameRef}
								className={styles.levelFrame}
								title={`${level.title} rendered level`}
								sandbox="allow-same-origin"
								srcDoc={`<!doctype html><html style="--world-height: ${RUNNER_WORLD_HEIGHT}px"><head><meta charset='utf-8'><link id='runner-system-css' rel='stylesheet' href='${withContentVersion(SYSTEM_CSS_URL, level.contentVersion)}'></head><body></body></html>`}
								onLoad={applyFrame}
								style={{
									width: worldWidth,
									height: RUNNER_WORLD_HEIGHT,
									pointerEvents:
										adminPreview ||
										(level.options.interactive && runMode === "running")
											? "auto"
											: "none",
								}}
							/>
							<svg
								ref={tileOutlineOverlayRef}
								className={styles.tileOutlineOverlay}
								viewBox={`0 0 ${worldWidth} ${RUNNER_WORLD_HEIGHT}`}
								aria-hidden="true"
							/>
							<svg
								ref={solidBorderOverlayRef}
								className={styles.solidBorderOverlay}
								viewBox={`0 0 ${worldWidth} ${RUNNER_WORLD_HEIGHT}`}
								aria-hidden="true"
							/>
							<div
								className={`${styles.player} ${endOverlay === "win" ? styles.playerHidden : ""}`}
								ref={playerRef}
								data-motion={motion}
								aria-label={`Runner ${motion}`}
							>
								<img
									ref={playerImageRef}
									src={withContentVersion(
										`${ASSET_BASE}/idle.gif`,
										level.contentVersion,
									)}
									alt=""
								/>
							</div>
							<img
								ref={fireballRef}
								className={styles.teleportFireball}
								src={withContentVersion(
									`${ASSET_BASE}/fire-ball.png`,
									level.contentVersion,
								)}
								alt=""
								aria-hidden="true"
							/>
							{!embedOnly && (
								<RunnerWorldInspection
									key={html}
									frameRef={frameRef}
									viewportRef={viewportRef}
									definitionsRef={worldDefinitionsRef}
									autoAnnotate={autoAnnotate}
								/>
							)}
						</div>
					</div>
				</section>

				{playbackOnly &&
					!embedOnly &&
					(adminPreview
						? adminControlsTarget
							? createPortal(playbackControls, adminControlsTarget)
							: null
						: playbackControls)}

				{!playbackOnly && (
					<WorkbenchSplit
						enabled={splitReady && !narrow}
						layout={workbenchLayout}
						lesson={
							<section
								className={styles.learningPanel}
								data-tour="lesson-panel"
							>
								<nav
									className={styles.learningTabs}
									aria-label="Lesson and tools"
									data-tour="lesson-tabs"
								>
									<button
										type="button"
										aria-pressed={!utilityTab && learningTab === "tutorial"}
										onClick={() => {
											setUtilityTab(null);
											setLearningTab("tutorial");
										}}
									>
										<svg
											aria-hidden="true"
											viewBox="0 0 20 20"
											fill="none"
											stroke="currentColor"
											strokeWidth="1.7"
											strokeLinejoin="round"
										>
											<path d="M10 5C8 3.5 5 3 2 4v11c3-1 6-.5 8 1 2-1.5 5-2 8-1V4c-3-1-6-.5-8 1Zm0 0v11" />
										</svg>
										Tutorial
									</button>
									<button
										type="button"
										aria-pressed={!utilityTab && learningTab === "objective"}
										onClick={() => {
											setUtilityTab(null);
											setLearningTab("objective");
										}}
									>
										<svg
											aria-hidden="true"
											viewBox="0 0 20 20"
											fill="none"
											stroke="currentColor"
											strokeWidth="1.7"
										>
											<circle cx="10" cy="10" r="7.5" />
											<circle cx="10" cy="10" r="4.25" />
											<circle
												cx="10"
												cy="10"
												r="1"
												fill="currentColor"
												stroke="none"
											/>
										</svg>
										Objective
									</button>
									<button
										type="button"
										data-tour="options-tab"
										aria-pressed={utilityTab === "options"}
										onClick={() => setUtilityTab("options")}
									>
										<span aria-hidden="true">⚙</span>
										Options
									</button>
									<button
										type="button"
										aria-pressed={utilityTab === "inspector"}
										onClick={() => setUtilityTab("inspector")}
									>
										<svg
											aria-hidden="true"
											viewBox="0 0 20 20"
											fill="none"
											stroke="currentColor"
											strokeWidth="1.7"
										>
											<circle cx="8.5" cy="8.5" r="5" />
											<path d="m12 12 4.5 4.5" />
										</svg>
										Inspector
									</button>
									<button
										type="button"
										aria-pressed={utilityTab === "rules"}
										onClick={() => setUtilityTab("rules")}
									>
										<svg
											aria-hidden="true"
											viewBox="0 0 20 20"
											fill="none"
											stroke="currentColor"
											strokeWidth="1.7"
										>
											<circle cx="10" cy="10" r="7.5" />
											<path d="m4.7 4.7 10.6 10.6" />
										</svg>
										Rules
									</button>
								</nav>
								<div
									className={styles.presentationContent}
									hidden={utilityTab !== null}
									data-tour="lesson-slides"
									onClick={(event) => {
										const target =
											event.target instanceof Element ? event.target : null;
										if (!target?.closest("[data-start-runner-tour]")) return;
										event.preventDefault();
										void startGameTour();
									}}
								>
									<PresentationPreview
										wide
										source={applyNameTemplate(
											learningTab === "objective"
												? level.objectiveHtml
												: level.tutorialHtml,
											preferences.name,
										)}
										format={level.slideFormat}
										delay={0}
										contentVersion={level.contentVersion}
									/>
								</div>
								{utilityTab === "options" && (
									<GameOptionsTabs
										preferences={preferences}
										onPreferencesChange={(next) => {
											setPreferences(next);
											setPreferencesSaved(false);
										}}
										preferencesSaved={preferencesSaved}
										onSavePreferences={() => savePlayerPreferences()}
										showBackground={showBackground}
										onShowBackgroundChange={updateShowBackground}
										highlightSolidBorders={highlightSolidBorders}
										onHighlightSolidBordersChange={updateHighlightSolidBorders}
										highlightTiles={highlightTiles}
										onHighlightTilesChange={updateHighlightTiles}
										autoAnnotate={autoAnnotate}
										onAutoAnnotateChange={updateAutoAnnotate}
									/>
								)}
								{utilityTab === "rules" && (
									<LevelRulesPanel
										allowedSelectors={level.restrictions.allowedSelectors ?? []}
										allowedProperties={level.restrictions.allowedProperties ?? []}
										forbiddenSelectors={level.restrictions.forbiddenSelectors}
										forbiddenProperties={level.restrictions.forbiddenProperties}
										readonlyHtml={level.restrictions.readonlyHtml}
										readonlyCss={level.restrictions.readonlyCss}
									/>
								)}
								{utilityTab === "inspector" && (
									<ComputedWorldStyles
										definitionsRef={worldDefinitionsRef}
										elementIndex={
											worldSelection?.levelId === level.levelId &&
											worldSelection.source === html
												? worldSelection.index
												: null
										}
										css={css}
									/>
								)}
							</section>
						}
						code={
							<section className={styles.codePanel} data-tour="code-editor">
								<header className={styles.codeHeader}>
									<nav
										className={styles.codeTabs}
										aria-label="Level source"
										data-tour="code-tabs"
									>
										{cssPinned ? (
											<PinnedCodeTab
												items={[
													{
														label: "HTML",
														readOnly: level.restrictions.readonlyHtml,
														spent: budgetUsage.html?.spent ?? 0,
														budget: budgetUsage.html?.budget ?? 0,
													},
													{
														label: "CSS",
														readOnly: level.restrictions.readonlyCss,
														spent: budgetUsage.css?.spent ?? 0,
														budget: budgetUsage.css?.budget ?? 0,
													},
												]}
												onUnpin={toggleCssPin}
											/>
										) : (
											<>
												<BudgetTabButton
													label="HTML"
													readOnly={level.restrictions.readonlyHtml}
													spent={budgetUsage.html?.spent ?? 0}
													budget={budgetUsage.html?.budget ?? 0}
													detail={`${budgetUsage.html?.baseline ?? 0} starter HTML points excluded from usage and budget`}
													active={editorTab === "html"}
													onClick={() => setEditorTab("html")}
												/>
												<BudgetTabButton
													label="CSS"
													readOnly={level.restrictions.readonlyCss}
													spent={budgetUsage.css?.spent ?? 0}
													budget={budgetUsage.css?.budget ?? 0}
													detail={`${budgetUsage.css?.selectors ?? 0} selectors × ${BUDGET_COSTS.cssSelector} · ${budgetUsage.css?.parameters ?? 0} parameters × ${BUDGET_COSTS.cssParameter}`}
													active={editorTab === "css"}
													onClick={() => setEditorTab("css")}
													onTogglePin={toggleCssPin}
												/>
											</>
										)}
									</nav>
									<GameRunControls
										runMode={runMode}
										complete={complete}
										disabled={runBlockers.length > 0}
										canResume={lives > 0}
										onRun={startRun}
										onPause={pauseRun}
										onResume={resumeRun}
										onReset={resetRun}
										dataTour="run-controls"
									/>
								</header>
								{pinSplit ? (
									<Group
										className={styles.pinnedSplit}
										id="player-code-split"
										onLayoutChanged={pinLayout.onLayoutChanged}
									>
										<Panel
											id="pinned-html"
											minSize="15%"
											defaultSize={`${pinLayout.defaultLayout?.["pinned-html"] ?? 50}%`}
											className={styles.pinnedPanel}
										>
											{renderMonaco("html")}
										</Panel>
										<Separator className={styles.pinnedHandle} />
										<Panel
											id="pinned-css"
											minSize="15%"
											defaultSize={`${pinLayout.defaultLayout?.["pinned-css"] ?? 50}%`}
											className={styles.pinnedPanel}
										>
											{renderMonaco("css")}
										</Panel>
									</Group>
								) : (
									renderMonaco(editorTab)
								)}
								<div className={styles.gameMessage} role="status" aria-live="polite" title={statusMessage}>
									<span className={restrictionWarnings.length ? styles.errorDot : styles.readyDot} aria-hidden="true" />
									<span className={styles.gameMessageText}>{statusMessage}</span>
								</div>
							</section>
						}
					/>
				)}

				{endOverlay && !embedOnly && (
					<AdminPreviewPortal enabled={adminPreview}>
						<div
							className={`${styles.endOverlay} ${adminPreview ? styles.adminPreviewEndOverlay : ""} ${endOverlay === "death" || winRejections.length ? styles.deathOverlay : styles.winOverlay}`}
							role="dialog"
							aria-modal="true"
							aria-labelledby="game-result-title"
						>
							<section className={styles.endDialog}>
								<span className={styles.endEyebrow}>
									{endOverlay === "death"
										? "RUN ENDED"
										: winRejections.length
											? "NOT ACCEPTED"
											: "PORTAL REACHED"}
								</span>
								<h2 id="game-result-title">
									{endOverlay === "death"
										? "You Died"
										: winRejections.length
											? "Solution Not Accepted"
											: "You Win!"}
								</h2>
								<p>
									{winRejections.length
										? `You reached the portal, but this solution breaks the level rules. ${winRejections.join(" ")} Fix it and run again.`
										: endOverlay === "death"
											? lives <= 0
												? `${deathCause ? `${deathCause}. ` : ""}You ran out of lives. Reset the level to try again.`
												: "You fell into the kill zone. Restart the level to try again."
											: nextCampaignLevel
												? `Level complete! ${levelTitleLabel(nextCampaignLevel)} is waiting for you.`
												: "You completed the game! You are a true CSS master."}
								</p>
								{endOverlay === "win" && winScore && !winRejections.length && (
									<WinResults
										score={winScore}
										contentVersion={level.contentVersion}
										instant={adminPreview}
									/>
								)}
								<div className={styles.endActions}>
									{endOverlay === "death" ? (
										<button
											type="button"
											className={styles.endPrimary}
											onClick={resetRun}
										>
											Restart
										</button>
									) : (
										<>
											{nextCampaignLevel && !winRejections.length && (
												<button
													type="button"
													className={styles.endPrimary}
													onClick={() => {
														setEndOverlay(null);
														onSelectLevel(nextCampaignLevel.levelId);
													}}
												>
													Next <span aria-hidden="true">→</span>
												</button>
											)}
											<button
												type="button"
												className={styles.endSecondary}
												onClick={resetRun}
											>
												Restart
											</button>
										</>
									)}
								</div>
							</section>
						</div>
					</AdminPreviewPortal>
				)}

				{preferencesLoaded && welcomeOpen && !playbackOnly && !embedOnly && (
					<div
						className={styles.welcomeOverlay}
						role="dialog"
						aria-modal="true"
						aria-labelledby="welcome-title"
					>
						<section className={styles.welcomeDialog}>
							<div className={styles.welcomeBrand}>
								<img
									src={withContentVersion(
										`${ASSET_BASE}/gem.png`,
										level.contentVersion,
									)}
									alt=""
								/>
								<span>GEM RUNNER</span>
							</div>
							<span className={styles.welcomeEyebrow}>
								YOUR CSS ADVENTURE STARTS HERE
							</span>
							<h2 id="welcome-title">Welcome to Gem Runner!</h2>
							<p className={styles.welcomeIntro}>
								Learn CSS by shaping the world around your runner.
								<br />
								Build each path, run the level, and watch your code change the
								game.
							</p>
							<p className={styles.welcomePrompt}>
								Before we begin the adventure, we need a couple of things.
							</p>
							<PlayerPreferencesControls
								preferences={preferences}
								onChange={(next) => {
									setPreferences(next);
									setPreferencesSaved(false);
								}}
								autoFocusName
							/>
							<button
								type="button"
								className={styles.welcomeStartButton}
								disabled={!frameReady || !preferences.name.trim()}
								onClick={savePlayerPreferences}
							>
								{frameReady ? "Save and Start" : "Loading level…"}
							</button>
						</section>
					</div>
				)}
			</div>

		</main>
	);
}

function BudgetUsageIndicator({
	label,
	spent,
	budget,
	readOnly,
}: {
	label: string;
	spent: number;
	budget: number;
	readOnly?: boolean;
}) {
	const percent =
		budget > 0 ? Math.min(100, (spent / budget) * 100) : spent > 0 ? 100 : 0;
	return (
		<>
			<span className={styles.budgetTabLabels}>
				<strong>{label}</strong>
				<b>
					{readOnly && (
						<svg
							width="12"
							height="12"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.5"
							aria-hidden="true"
						>
							<rect x="3.5" y="7" width="9" height="7" rx="1.5" />
							<path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
						</svg>
					)}
					{readOnly ? "Read-only" : `${spent} / ${budget}`}
				</b>
			</span>
			{!readOnly && (
				<span className={styles.budgetTabTrack} aria-hidden="true">
					<i style={{ width: `${percent}%` }} />
				</span>
			)}
		</>
	);
}

export function BudgetTabButton({
	label,
	readOnly,
	spent,
	budget,
	detail,
	active,
	onClick,
	pinned,
	onTogglePin,
}: {
	label: string;
	readOnly?: boolean;
	spent: number;
	budget: number;
	detail: string;
	active: boolean;
	onClick: () => void;
	pinned?: boolean;
	onTogglePin?: () => void;
}) {
	const [showDetails, setShowDetails] = useState(false);
	const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const over = !readOnly && spent > budget;
	const openDetailsSoon = () => {
		if (showTimer.current !== null) clearTimeout(showTimer.current);
		showTimer.current = setTimeout(() => setShowDetails(true), 200);
	};
	const closeDetails = () => {
		if (showTimer.current !== null) clearTimeout(showTimer.current);
		showTimer.current = null;
		setShowDetails(false);
	};
	useEffect(
		() => () => {
			if (showTimer.current !== null) clearTimeout(showTimer.current);
		},
		[],
	);

	return (
		<span
			className={styles.budgetTabWrap}
			onMouseEnter={openDetailsSoon}
			onMouseLeave={closeDetails}
		>
			<button
				type="button"
				className={`${styles.budgetTab} ${over ? styles.budgetTabOver : ""}`}
				aria-label={`${label} tab${readOnly ? ", read-only" : `, budget ${spent} of ${budget}`}`}
				aria-pressed={active}
				onFocus={openDetailsSoon}
				onBlur={closeDetails}
				onClick={onClick}
			>
				<BudgetUsageIndicator
					label={label}
					spent={spent}
					budget={budget}
					readOnly={readOnly}
				/>
			</button>
			{onTogglePin && (
				<button
					type="button"
					className={`${styles.tabPin} ${pinned ? styles.tabPinActive : ""}`}
					aria-pressed={pinned}
					aria-label={pinned ? "Unpin CSS" : "Pin CSS beside the other tab"}
					title={pinned ? "Unpin CSS" : "Pin CSS beside the other tab"}
					onClick={onTogglePin}
				>
					<PinIcon pinned={pinned} />
				</button>
			)}
			{showDetails && (
				<span className={styles.budgetTooltip} role="tooltip">
					{readOnly
						? `${label} is read-only and does not count toward the score.`
						: detail}
				</span>
			)}
		</span>
	);
}

export function PlayerPreferencesControls({
	preferences,
	onChange,
	autoFocusName = false,
}: {
	preferences: PlayerPreferences;
	onChange: (preferences: PlayerPreferences) => void;
	autoFocusName?: boolean;
}) {
	return (
		<div className={styles.playerPreferences}>
			<label className={styles.preferenceName}>
				<span>What should we call you?</span>
				<input
					type="text"
					value={preferences.name}
					maxLength={40}
					autoFocus={autoFocusName}
					autoComplete="given-name"
					placeholder="Your name"
					onChange={(event) =>
						onChange({ ...preferences, name: event.target.value })
					}
				/>
				<small>
					Don't worry, your name is safe with us. And you will be able to change
					it late in options
				</small>
			</label>
			<label className={styles.preferenceName}>
				<span>Game speed</span>
				<select
					value={preferences.gameSpeed ?? 1}
					onChange={(event) => {
						const gameSpeed = Number(event.target.value);
						if (isGameSpeed(gameSpeed)) onChange({ ...preferences, gameSpeed });
					}}
				>
					{GAME_SPEED_OPTIONS.map(({ label, value }) => (
						<option key={value} value={value}>
							{label} - {value}x
						</option>
					))}
				</select>
			</label>
			<label className={styles.tutorialPreference}>
				<span className={styles.preferenceCheck}>
					<input
						type="checkbox"
						checked={preferences.showTutorials}
						onChange={(event) =>
							onChange({ ...preferences, showTutorials: event.target.checked })
						}
					/>
					<i aria-hidden="true" />
				</span>
				<span className={styles.preferenceText}>
					<strong>
						Show Tutorials <em>RECOMMENDED</em>
					</strong>
					<small>
						Recommended for CSS learners. Show the tutorial when you arrive at
						each level.
					</small>
				</span>
			</label>
		</div>
	);
}

export function SavePreferencesButton({
	saved,
	onSave,
}: {
	saved: boolean;
	onSave: () => void;
}) {
	return (
		<button
			type="button"
			className={styles.savePreferencesButton}
			onClick={onSave}
		>
			{saved ? "Preferences Saved" : "Save Preferences"}
		</button>
	);
}

export function GameOptionsTabs({
	preferences,
	onPreferencesChange,
	preferencesSaved,
	onSavePreferences,
	levelOptions,
	...displayOptions
}: {
	preferences: PlayerPreferences;
	onPreferencesChange: (preferences: PlayerPreferences) => void;
	preferencesSaved: boolean;
	onSavePreferences: () => void;
	levelOptions?: ReactNode;
} & GameDisplayOptionsProps) {
	const [activeTab, setActiveTab] = useState<"display" | "game" | "level">(
		levelOptions ? "level" : "display",
	);
	return (
		<section
			className={styles.optionsPanel}
			aria-label="Options"
			data-tour="options-panel"
		>
			<nav className={styles.optionTabs} aria-label="Option categories">
				{levelOptions && (
					<button
						type="button"
						aria-pressed={activeTab === "level"}
						onClick={() => setActiveTab("level")}
					>
						Level options
					</button>
				)}
				<button
					type="button"
					aria-pressed={activeTab === "display"}
					onClick={() => setActiveTab("display")}
				>
					Display options
				</button>
				<button
					type="button"
					data-tour="game-options-tab"
					aria-pressed={activeTab === "game"}
					onClick={() => setActiveTab("game")}
				>
					Game options
				</button>
			</nav>
			{activeTab === "display" ? (
				<div className={styles.optionsTabContent} data-tour="display-options">
					<div className={styles.optionsIntro}>
						<span>GAME VIEW</span>
						<h2>Display options</h2>
						<p>
							Choose which game details are visible while you build and play the
							level.
						</p>
					</div>
					<GameDisplayOptions {...displayOptions} />
				</div>
			) : activeTab === "game" ? (
				<div
					className={styles.optionsTabContent}
					data-tour="player-preferences"
				>
					<div className={styles.optionsIntro}>
						<span>PLAYER</span>
						<h2>Game options</h2>
						<p>
							Personalize lesson content and choose whether tutorials open when
							you enter a level.
						</p>
					</div>
					<PlayerPreferencesControls
						preferences={preferences}
						onChange={onPreferencesChange}
					/>
					<SavePreferencesButton
						saved={preferencesSaved}
						onSave={onSavePreferences}
					/>
				</div>
			) : (
				levelOptions
			)}
		</section>
	);
}

type GameDisplayOptionsProps = {
	showBackground: boolean;
	onShowBackgroundChange: (show: boolean) => void;
	highlightSolidBorders: boolean;
	onHighlightSolidBordersChange: (show: boolean) => void;
	highlightTiles: boolean;
	onHighlightTilesChange: (show: boolean) => void;
	autoAnnotate: boolean;
	onAutoAnnotateChange: (show: boolean) => void;
};

export function GameDisplayOptions({
	showBackground,
	onShowBackgroundChange,
	highlightSolidBorders,
	onHighlightSolidBordersChange,
	highlightTiles,
	onHighlightTilesChange,
	autoAnnotate,
	onAutoAnnotateChange,
}: GameDisplayOptionsProps) {
	return (
		<div className={styles.displayOptions}>
			<label className={styles.optionCard}>
				<span className={styles.optionIcon} aria-hidden="true">
					▧
				</span>
				<span className={styles.optionCopy}>
					<strong>Show Background</strong>
					<small>Show the world scenery behind the level.</small>
				</span>
				<input
					type="checkbox"
					checked={showBackground}
					onChange={(event) => onShowBackgroundChange(event.target.checked)}
				/>
			</label>
			<label className={styles.optionCard}>
				<span className={styles.optionIcon} aria-hidden="true">
					▦
				</span>
				<span className={styles.optionCopy}>
					<strong>Highlight solid borders</strong>
					<small>Outline every solid border in green in the game view.</small>
				</span>
				<input
					type="checkbox"
					checked={highlightSolidBorders}
					onChange={(event) =>
						onHighlightSolidBordersChange(event.target.checked)
					}
				/>
			</label>
			<label className={styles.optionCard}>
				<span className={styles.optionIcon} aria-hidden="true">
					▧
				</span>
				<span className={styles.optionCopy}>
					<strong>Highlight tiles</strong>
					<small>
						Outline blocks, spacers, pickups, hazards, and other tiles.
					</small>
				</span>
				<input
					type="checkbox"
					checked={highlightTiles}
					onChange={(event) => onHighlightTilesChange(event.target.checked)}
				/>
			</label>
			<label className={styles.optionCard}>
				<span className={styles.optionIcon} aria-hidden="true">
					&lt;&gt;
				</span>
				<span className={styles.optionCopy}>
					<strong>Auto Annotate</strong>
					<small>Show classes, IDs, and properties inside each block.</small>
				</span>
				<input
					type="checkbox"
					checked={autoAnnotate}
					onChange={(event) => onAutoAnnotateChange(event.target.checked)}
				/>
			</label>
		</div>
	);
}

function GameRunControls({
	runMode,
	complete,
	disabled,
	canResume,
	showReset = false,
	playLabel,
	onRun,
	onPause,
	onResume,
	onReset,
	dataTour,
}: {
	runMode: GameMode;
	complete: boolean;
	disabled: boolean;
	canResume: boolean;
	showReset?: boolean;
	playLabel?: string;
	onRun: () => void;
	onPause: () => void;
	onResume: () => void;
	onReset: () => void;
	dataTour?: string;
}) {
	return (
		<div className={styles.runControls} data-tour={dataTour}>
			{runMode === "ready" && (
				<button
					type="button"
					className={styles.runButton}
					onClick={onRun}
					disabled={disabled}
				>
					▶ {playLabel ?? (complete ? "Play again" : "Play")}
				</button>
			)}
			{runMode === "running" && (
				<button
					type="button"
					className={styles.runButton}
					onClick={onPause}
					data-running="true"
				>
					Ⅱ Pause
				</button>
			)}
			{runMode === "paused" && (
				<button
					type="button"
					className={styles.runButton}
					onClick={onResume}
					disabled={!canResume}
				>
					▶ Resume
				</button>
			)}
			{runMode === "win" && (
				<button type="button" className={styles.runButton} disabled>
					Winning…
				</button>
			)}
			{(showReset ||
				runMode === "running" ||
				runMode === "paused" ||
				runMode === "win" ||
				runMode === "complete" ||
				(runMode === "ready" && complete)) && (
				<button type="button" className={styles.resetButton} onClick={onReset}>
					↻ Reset
				</button>
			)}
		</div>
	);
}

function ResultBudgetTile({
	label,
	spent,
	budget,
}: {
	label: string;
	spent: number;
	budget: number;
}) {
	const over = spent > budget;
	const overPercent =
		budget > 0 ? Math.round(((spent - budget) / budget) * 100) : 0;
	return (
		<div
			className={`${styles.resultBudgetTile} ${over ? styles.budgetTabOver : ""}`}
		>
			<BudgetUsageIndicator label={label} spent={spent} budget={budget} />
			<small>
				{over
					? overPercent > 0
						? `${overPercent}% over budget`
						: "Over budget"
					: "Within budget"}
			</small>
		</div>
	);
}

function WinResults({
	score,
	contentVersion,
	instant = false,
}: {
	score: WinScore;
	contentVersion?: string | number;
	instant?: boolean;
}) {
	const [displayedScore, setDisplayedScore] = useState(
		instant ? score.total : 0,
	);
	const shownStars = starsForScore(displayedScore);

	useEffect(() => {
		if (instant) {
			setDisplayedScore(score.total);
			return;
		}
		let frame = 0;
		const started = performance.now();
		const duration = 3200;
		const animateScore = (now: number) => {
			const progress = Math.min(1, (now - started) / duration);
			setDisplayedScore(Math.round(score.total * progress));
			if (progress < 1) frame = requestAnimationFrame(animateScore);
		};
		frame = requestAnimationFrame(animateScore);
		return () => {
			cancelAnimationFrame(frame);
		};
	}, [score.total, instant]);

	const { budget, time, gems } = RUNNER_SCORE_WEIGHTS;
	const hasBudgetScore = score.budgetScore !== null;
	const hasGemScore = score.gemsScore !== null;

	return (
		<section className={styles.winResults} aria-label="Final score">
			<div className={styles.scoreHero}>
				<span>FINAL SCORE</span>
				<div className={styles.scoreTotalWrap}>
					<strong
						className={styles.scoreTotal}
						aria-live="polite"
						tabIndex={0}
						aria-describedby="weighted-score-formula"
					>
						{displayedScore}
						<small>%</small>
					</strong>
					<span
						id="weighted-score-formula"
						className={styles.scoreFormula}
						role="tooltip"
					>
						Weighted score: ({hasBudgetScore ? `budget × ${budget} + ` : ""}time
						× {time}
						{hasGemScore ? ` + gems × ${gems}` : ""}) /{" "}
						{(hasBudgetScore ? budget : 0) + time + (hasGemScore ? gems : 0)}
					</span>
				</div>
				<div
					className={styles.starRating}
					aria-label={`${shownStars} of ${score.stars} stars earned`}
				>
					{Array.from({ length: 5 }, (_, index) => {
						const star = index + 1;
						return (
							<img
								key={star}
								src={withContentVersion(
									`${ASSET_BASE}/star.png`,
									contentVersion,
								)}
								className={`${styles.scoreStar} ${star <= shownStars ? styles.scoreStarEarned : styles.scoreStarEmpty}`}
								alt=""
								aria-hidden="true"
							/>
						);
					})}
				</div>
				<small>
					{shownStars} {shownStars === 1 ? "star" : "stars"} earned
				</small>
			</div>
			<div className={styles.scoreBreakdown}>
				{score.budgetScore !== null && (
					<article className={styles.scoreCategory}>
						<header>
							<strong>Code budget</strong>
							<b>×{budget}</b>
						</header>
						<strong className={styles.categoryScore}>
							{Math.round(score.budgetScore)}%
						</strong>
						<div className={styles.resultBudgetTiles}>
							{score.budgetUsage.html && (
								<ResultBudgetTile label="HTML" {...score.budgetUsage.html} />
							)}
							{score.budgetUsage.css && (
								<ResultBudgetTile label="CSS" {...score.budgetUsage.css} />
							)}
						</div>
					</article>
				)}
				<article className={styles.scoreCategory}>
					<header>
						<strong>Time left</strong>
						<b>×{time}</b>
					</header>
					<strong className={styles.categoryScore}>
						{score.timeScore.toFixed(0)}%
					</strong>
					<small>
						{score.timeSpent.toFixed(1)}s used · {score.timeBudget}s par
					</small>
				</article>
				{hasGemScore && (
					<article className={styles.scoreCategory}>
						<header>
							<strong>Gems</strong>
							<b>×{gems}</b>
						</header>
						<strong className={styles.categoryScore}>{score.gemsScore}%</strong>
						<small>
							{score.gemsCollected} / {score.gemsTotal} collected
						</small>
					</article>
				)}
			</div>
		</section>
	);
}

function WorkbenchSplit({
	enabled,
	layout,
	lesson,
	code,
}: {
	enabled: boolean;
	layout: ReturnType<typeof useDefaultLayout>;
	lesson: ReactNode;
	code: ReactNode;
}) {
	if (!enabled) {
		return (
			<section className={styles.workbench}>
				{lesson}
				{code}
			</section>
		);
	}
	return (
		<Group
			className={styles.workbenchSplit}
			id="player-workbench-split"
			onLayoutChanged={layout.onLayoutChanged}
		>
			<Panel
				id="lesson"
				minSize="20%"
				defaultSize={`${layout.defaultLayout?.lesson ?? 44}%`}
				className={styles.workbenchPanel}
			>
				{lesson}
			</Panel>
			<Separator className={styles.pinnedHandle} />
			<Panel
				id="code"
				minSize="25%"
				defaultSize={`${layout.defaultLayout?.code ?? 56}%`}
				className={styles.workbenchPanel}
			>
				{code}
			</Panel>
		</Group>
	);
}

export function CodeTabsNav({
	children,
	style,
}: {
	children: ReactNode;
	style?: CSSProperties;
}) {
	return (
		<nav className={styles.codeTabs} aria-label="Level source" style={style}>
			{children}
		</nav>
	);
}

export function LevelRulesPanel({
	allowedSelectors = [],
	allowedProperties = [],
	forbiddenSelectors,
	forbiddenProperties,
	readonlyHtml,
	readonlyCss,
}: {
	allowedSelectors?: string[];
	allowedProperties?: string[];
	forbiddenSelectors: string[];
	forbiddenProperties: string[];
	readonlyHtml?: boolean;
	readonlyCss?: boolean;
}) {
	return (
		<section className={styles.computedInspector}>
			<h2>Rules</h2>
			{allowedSelectors.length === 0 &&
			allowedProperties.length === 0 &&
			forbiddenSelectors.length === 0 &&
			forbiddenProperties.length === 0 &&
			!readonlyHtml &&
			!readonlyCss ? (
				<p>Nothing is prohibited in this level.</p>
			) : (
				<>
					{allowedSelectors.length > 0 && <><p>Only these exact selectors are allowed:</p><ul className={styles.rulesList}>{allowedSelectors.map((rule) => <li key={rule}><code>{rule}</code></li>)}</ul></>}
					{allowedProperties.length > 0 && <><p>Only these CSS properties or values are allowed:</p><ul className={styles.rulesList}>{allowedProperties.map((rule) => <li key={rule}><code>{rule}</code></li>)}</ul></>}
					{(allowedSelectors.length > 0 || allowedProperties.length > 0) && <p>CSS at-rules and escapes are not allowed; selector allowlists also reject nested rules. Editable HTML cannot contain inline styles, stylesheets, or embedded documents.</p>}
					{forbiddenSelectors.length > 0 && (
						<>
							<p>These selectors are not allowed:</p>
							<ul className={styles.rulesList}>
								{forbiddenSelectors.map((rule) => (
									<li key={rule}>
										<code title={describeSelectorRule(rule)}>{rule}</code>
									</li>
								))}
							</ul>
						</>
					)}
					{forbiddenProperties.length > 0 && (
						<>
							<p>These CSS properties are not allowed:</p>
							<ul className={styles.rulesList}>
								{forbiddenProperties.map((rule) => (
									<li key={rule}>
										<code>{rule}</code>
									</li>
								))}
							</ul>
						</>
					)}
					{(readonlyHtml || readonlyCss) && (
						<>
							<p>These editors are read-only:</p>
							<ul className={styles.rulesList}>
								{readonlyHtml && <li>HTML</li>}
								{readonlyCss && <li>CSS</li>}
							</ul>
						</>
					)}
				</>
			)}
		</section>
	);
}

export function PinIcon({ pinned }: { pinned?: boolean }) {
	const url = `url(/icons/${pinned ? "push-pin-slash" : "push-pin"}.svg)`;
	return (
		<span
			aria-hidden="true"
			className={styles.pinGlyph}
			style={{ WebkitMaskImage: url, maskImage: url }}
		/>
	);
}

export function PinnedCodeTab({
	items,
	onUnpin,
	active = true,
	onClick,
}: {
	items: { label: string; readOnly?: boolean; spent: number; budget: number }[];
	onUnpin: () => void;
	active?: boolean;
	onClick?: () => void;
}) {
	return (
		<span className={styles.budgetTabWrap}>
			<button
				type="button"
				className={`${styles.budgetTab} ${styles.pinnedTab}`}
				aria-pressed={active}
				onClick={onClick}
				aria-label={`${items.map((item) => item.label).join(" and ")} pinned side by side`}
			>
				{items.map((item) => (
					<span key={item.label} className={styles.pinnedTabItem}>
						<BudgetUsageIndicator {...item} />
					</span>
				))}
			</button>
			<button
				type="button"
				className={`${styles.tabPin} ${styles.tabPinActive}`}
				aria-label="Unpin HTML and CSS"
				title="Unpin"
				onClick={onUnpin}
			>
				<PinIcon pinned />
			</button>
		</span>
	);
}

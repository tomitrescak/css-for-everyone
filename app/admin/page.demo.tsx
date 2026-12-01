"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
	type FormEvent,
	useCallback,
	Fragment,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { cssSelectorAtOffset, htmlWorldElementIndexAtOffset } from "../admin-editor-highlights";
import {
	adminWorldElements,
	directTileText,
	type AdminWorldMove,
	type AdminWorldSelection,
} from "../admin-world-hooks";
import { captureBuilderImage, createBuilderMask } from "../builder-rendering";
import { BuilderWorkspace } from "../builder-level";
import { withBuilderAssetVersion } from "../content-version";
import { correctQuizChoices, removeQuizChoice } from "../quiz-answers";
import CampaignProgressBar from "../campaign-progress-bar";
import { resolveQuizExample } from "../quiz-example";
import QuizLevel, { QuizExample, QuizRenderedExample } from "../quiz-level";
import quizStyles from "../quiz-level.module.css";
import CampaignGame, {
	BudgetTabButton,
	CodeTabsNav,
	DEFAULT_PLAYER_PREFERENCES,
	LevelRulesPanel,
	PinnedCodeTab,
	GameOptionsTabs,
	type PlayerPreferences,
	persistPlayerPreferences,
	readPlayerPreferences,
} from "../campaign-game";
import { captureProgressStore, loadCampaignState } from "../campaign-progress";
import {
	normalizeSelfClosingTileShorthand,
} from "../expand-level-tiles";
import {
	type GameObjectsConfig,
	PORTAL_GROUND_SELECTOR,
	START_GROUND_SELECTOR,
} from "../game-engine";
import {
	BUDGET_COSTS,
	DEFAULT_CSS_BUDGET,
	DEFAULT_HTML_BUDGET,
	measureLearnerBudget,
	RUNNER_WORLD_HEIGHT,
} from "../game-rules";
import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";
import { createBlankLevel } from "../level-library";
import { DEFAULT_LOCALE, loadCampaign, loadLevel } from "../level-loader";
import { moveLevel } from "../level-order";
import {
	adminLevelPath,
	DEFAULT_WORLD_ID,
	findRoutedLevel,
	gameLevelPath,
} from "../level-routes";
import { levelTitleLabel, type CampaignLevel, type CampaignLevelSummary, type LevelCodeVersion } from "../level-types";
import {
	type EditableLevel,
	toCampaignLevel,
	toEditableLevel,
} from "../presentation-slides";
import { ComputedCssRule } from "../runner-world-inspection";
import SlidePicker from "../slide-picker";
import styles from "../studio.module.css";
import useBodyScrollLock from "../use-body-scroll-lock";
import { inspectedSelector } from "../world-computed-css";

const MonacoCode = dynamic(() => import("../monaco-code"), {
	ssr: false,
	loading: () => <div className={styles.loadingEditor}>Loading Monaco…</div>,
});
const RestrictedCodeEditor = dynamic(() => import("../restricted-code-editor"), {
	ssr: false,
	loading: () => <div className={styles.loadingEditor}>Loading Monaco…</div>,
});
const PresentationPreview = dynamic(() => import("../presentation-preview"), {
	ssr: false,
});

function QuizTextField({ label, value, onChange }: {
	label: string;
	value: string;
	onChange: (value: string) => void;
}) {
	const fieldRef = useRef<HTMLDivElement>(null);
	const lastReported = useRef<string | null>(null);
	const trailingNewline = useRef<Node | null>(null);

	useLayoutEffect(() => {
		const field = fieldRef.current;
		if (field && lastReported.current !== value) {
			field.textContent = value;
			lastReported.current = value;
			trailingNewline.current = value.endsWith("\n")
				? field.appendChild(document.createTextNode("\n"))
				: null;
		}
	}, [value]);

	return <div
		ref={fieldRef}
		className={styles.quizAdminEditable}
		contentEditable="plaintext-only"
		role="textbox"
		aria-label={label}
		aria-multiline="true"
		onInput={(event) => {
			const field = event.currentTarget;
			const selection = window.getSelection();
			const input = event.nativeEvent;
			const last = field.lastChild;
			// Chromium adds a trailing newline node to display an empty final line.
			if (input instanceof InputEvent && ["insertLineBreak", "insertParagraph", "insertFromPaste"].includes(input.inputType) &&
				last?.nodeType === Node.TEXT_NODE && last.textContent === "\n" &&
				selection?.isCollapsed && selection.anchorNode === last && selection.anchorOffset === 0) {
				trailingNewline.current = last;
			}
			if (trailingNewline.current !== last) trailingNewline.current = null;
			const text = field.innerText;
			const next = trailingNewline.current && text.endsWith("\n") ? text.slice(0, -1) : text;
			lastReported.current = next;
			onChange(next);
		}}
	/>;
}

function AdminQuizSourceEditor({ label, language, original, value, mode, onModeChange, onChange }: {
	label: string;
	language: "html" | "css";
	original: string;
	value: string;
	mode: "original" | "preview";
	onModeChange: (mode: "original" | "preview") => void;
	onChange: (value: string) => void;
}) {
	return <figure className={quizStyles.exampleCodePane} aria-label={`${label} example ${language.toUpperCase()}`}>
		<figcaption><span>{language.toUpperCase()}</span>
			<div className={quizStyles.exampleSourceToggle} role="group" aria-label={`${label} ${language.toUpperCase()} source`}>
				{(["original", "preview"] as const).map((option) => <button type="button" key={option} aria-label={`Show ${label.toLowerCase()} ${language.toUpperCase()} ${option}`} aria-pressed={mode === option} onClick={() => onModeChange(option)}>{option === "original" ? "Original" : "Preview"}</button>)}
			</div>
		</figcaption>
		<div className={quizStyles.exampleEditor}>
			{/* Remount so changing sources cannot be reported as an edit. */}
			<MonacoCode
				key={mode}
				language={language}
				value={mode === "original" ? original : value}
				readOnly={mode === "original"}
				onChange={onChange}
			/>
		</div>
	</figure>;
}

function AdminQuizExampleWorkspace({ label, original, example, onChange }: {
	label: string;
	original: LevelCodeVersion;
	example: Partial<LevelCodeVersion> | undefined;
	onChange: (update: Partial<LevelCodeVersion>) => void;
}) {
	const [previewSources, setPreviewSources] = useState({ html: true, css: true });
	const source = resolveQuizExample(original, example, previewSources);
	return <div className={quizStyles.exampleWorkspace}>
		<div className={quizStyles.exampleCodeColumn}>
			{(["html", "css"] as const).map((language) => <AdminQuizSourceEditor
				key={language}
				label={label}
				language={language}
				original={original[language]}
				value={example?.[language] ?? ""}
				mode={previewSources[language] ? "preview" : "original"}
				onModeChange={(mode) => setPreviewSources((previous) => ({ ...previous, [language]: mode === "preview" }))}
				onChange={(value) => onChange({ [language]: value })}
			/>)}
		</div>
		<QuizRenderedExample title={`${label} example`} source={source} />
	</div>;
}

type AdminTab = "html" | "css" | "system" | "tutorial" | "objective" | "options" | "quiz" | "rules";
type PreviewSelection = AdminWorldSelection;
type TilePreset =
	| "jump"
	| "stop"
	| "slow"
	| "speed"
	| "gem"
	| "heart"
	| "ground"
	| "start"
	| "spikes"
	| "finish"
	| "turn"
	| "enemy"
	| "spacer"
	| "block";
type SourceFormatIssue = {
	levelId: string;
	version: "initial" | "solution";
	language: "html" | "css";
	message: string;
	line: number;
	column: number;
};
type PresentationFormatIssue = {
	levelId: string;
	tab: "objective" | "tutorial";
	slideIndex: number;
	message: string;
	line: number;
	column: number;
};
const TILE_SIZES = ["xxs", "xs", "s", "m", "l", "xl", "xxl"] as const;

function AdminTabIcon({
	name,
}: {
	name: AdminTab;
}) {
	const common = {
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 1.7,
		strokeLinecap: "round" as const,
		strokeLinejoin: "round" as const,
	};
	return (
		<svg
			className={styles.adminTabIcon}
			viewBox="0 0 20 20"
			aria-hidden="true"
			{...common}
		>
			{name === "html" && (
				<>
					<path d="m7 5-5 5 5 5M13 5l5 5-5 5" />
					<path d="m11.5 3-3 14" />
				</>
			)}
			{name === "css" && (
				<>
					<path d="M4 3h12l1 3H3l1-3Z" />
					<path d="M4 6v9l6 3 6-3V6" />
					<path d="M7 10h6M7 13h4" />
				</>
			)}
			{name === "system" && (
				<>
					<circle cx="10" cy="10" r="2.5" />
					<path d="M10 2.5v2.2M10 15.3v2.2M2.5 10h2.2M15.3 10h2.2M4.7 4.7l1.6 1.6M13.7 13.7l1.6 1.6M4.7 15.3l1.6-1.6M13.7 6.3l1.6-1.6" />
				</>
			)}
			{name === "tutorial" && (
				<>
					<path d="M10 5c-2-2-5-2-8-1v11c3-1 6-1 8 1 2-2 5-2 8-1V4c-3-1-6-1-8 1Z" />
					<path d="M10 5v11" />
				</>
			)}
			{(name === "objective" || name === "quiz") && (
				<>
					<path d="M4 5h12M4 10h12M4 15h8" />
					<path d="m2 5 1 1 2-2M2 10l1 1 2-2M2 15l1 1 2-2" />
				</>
			)}
			{name === "rules" && (
				<>
					<circle cx="10" cy="10" r="7" />
					<path d="m5 5 10 10" />
				</>
			)}
			{name === "options" && (
				<>
					<circle cx="10" cy="10" r="3" />
					<path d="m8.7 2.5.5 1.6a6 6 0 0 1 1.6 0l.5-1.6 2.1.9-.7 1.5c.4.4.8.8 1.1 1.3l1.7-.3.6 2.2-1.6.6a6 6 0 0 1 0 1.6l1.6.6-.6 2.2-1.7-.3a6 6 0 0 1-1.1 1.3l.7 1.5-2.1.9-.5-1.6a6 6 0 0 1-1.6 0l-.5 1.6-2.1-.9.7-1.5a6 6 0 0 1-1.1-1.3l-1.7.3-.6-2.2 1.6-.6a6 6 0 0 1 0-1.6l-1.6-.6.6-2.2 1.7.3a6 6 0 0 1 1.1-1.3L6.6 3.4l2.1-.9Z" />
				</>
			)}
		</svg>
	);
}

function escapeHtmlAttribute(value: string) {
	return value.replace(
		/[&<>"']/g,
		(character) =>
			({
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				'"': "&quot;",
				"'": "&#39;",
			})[character] ?? character,
	);
}

const runnerEndpoints = [
	{ id: "start", name: "Start", selector: START_GROUND_SELECTOR },
	{ id: "portal", name: "Portal", selector: PORTAL_GROUND_SELECTOR },
] as const;

function missingRunnerEndpoints(html: string) {
	const document = new DOMParser().parseFromString(
		normalizeSelfClosingTileShorthand(html),
		"text/html",
	);
	const level = document.querySelector("main.level");
	return runnerEndpoints.filter(({ selector }) => !level?.querySelector(selector));
}
const PRESETS: Array<{ id: TilePreset; name: string; description: string }> = [
	{
		id: "jump",
		name: "Jump",
		description: "Brown block that launches the runner on top contact.",
	},
	{
		id: "turn",
		name: "Change direction",
		description: "Brown block that reverses the runner on side contact.",
	},
	{
		id: "stop",
		name: "Stop",
		description: "Red ground tile that stops the runner.",
	},
	{
		id: "slow",
		name: "Slow down",
		description: "Dotted ground border reduces speed.",
	},
	{
		id: "speed",
		name: "Speed up",
		description: "Dashed ground border increases speed.",
	},
	{ id: "ground", name: "Ground", description: "Solid bordered platform." },
	{
		id: "spacer",
		name: "Spacer",
		description: "Horizontal gap between tiles.",
	},
	{ id: "gem", name: "Gem", description: "Collectible gem trigger." },
	{ id: "heart", name: "Heart", description: "Health pickup trigger." },
	{
		id: "enemy",
		name: "Enemy",
		description: "Trigger that damages the runner.",
	},
	{
		id: "spikes",
		name: "Spikes",
		description: "Hazard trigger that damages the runner.",
	},
	{
		id: "start",
		name: "Start",
		description: "Start artwork with a ground platform.",
	},
	{
		id: "finish",
		name: "Finish",
		description: "Portal artwork with a finish trigger.",
	},
	{ id: "block", name: "Plain block", description: "Solid bordered block." },
];
function tileElements(document: Document) {
	const root = document.querySelector("main.level");
	return root ? adminWorldElements(root) : [];
}

function parseTileSource(html: string) {
	return new DOMParser().parseFromString(normalizeSelfClosingTileShorthand(html), "text/html");
}

function makePreset(document: Document, preset: TilePreset, id: string) {
	const element = document.createElement("div");
	if (preset === "jump" || preset === "turn")
		element.className = "block brown m";
	if (preset === "turn") {
		element.style.width = "20px";
		element.style.height = "50px";
	} else if (preset === "stop") {
		element.className = "block ground m";
		element.style.backgroundColor = "#df3945";
	} else if (preset === "slow" || preset === "speed") {
		element.className = "block ground m";
		element.style.borderStyle = preset === "slow" ? "dotted" : "dashed";
	} else if (preset === "ground") element.className = "block ground m";
	else if (preset === "spacer") element.className = "spacer m";
	else if (preset === "block") element.className = "block m";
	else if (preset === "gem") element.className = "gem";
	else if (preset === "heart" || preset === "enemy") {
		element.className = `tile trigger ${preset === "heart" ? "health" : "enemy"}`;
		const art = document.createElement("div");
		art.className = "tile-art";
		const icon = document.createElement("span");
		icon.className = preset === "heart" ? "heart-icon" : "enemy-icon";
		icon.textContent = preset === "heart" ? "♥" : "☠";
		art.append(icon);
		element.append(art);
		element.style.width = "42px";
		element.style.height = "42px";
	} else if (preset === "spikes") {
		element.className = "spike trigger";
		element.style.width = "130px";
		element.style.height = "25px";
	} else if (preset === "start" || preset === "finish") {
		element.id = preset === "start" ? "start" : "portal";
		element.className = "block ground";
		if (preset === "finish") element.style.setProperty("--block-width", "160px");
	}
	if (id && id !== "start" && id !== "portal" && !element.id) element.id = id;
	return element;
}

function applyTileMutation(
	html: string,
	index: number,
	mutate: (element: HTMLElement, document: Document) => void,
) {
	const document = parseTileSource(html);
	const root = document.querySelector("main.level");
	const element = tileElements(document)[index];
	if (!root || !element) return null;
	mutate(element, document);
	return { html: root.outerHTML, element };
}

function isEditableLevel(level: CampaignLevelSummary): level is EditableLevel {
	return "presentations" in level;
}

function suggestLevelId(levels: CampaignLevelSummary[], worldId: string) {
	const worldLevels = levels.filter(
		(level) => (level.worldId ?? DEFAULT_WORLD_ID) === worldId,
	);
	const firstPrefix = worldLevels
		.map((level) => level.levelId.match(/^([0-9]{2})-[0-9]{2}-/)?.[1])
		.find(Boolean);
	const prefix = worldId === "examples" ? "01" : firstPrefix ?? "01";
	const highest = worldLevels.reduce((max, level) => {
		const match = level.levelId.match(new RegExp(`^${prefix}-(\\d{2})-`));
		return match ? Math.max(max, Number(match[1])) : max;
	}, 0);
	const sequence = String(highest + 1).padStart(2, "0");
	return `${prefix}-${sequence}-new-level`;
}

// react-resizable-panels reads localStorage eagerly, which does not exist while server-rendering.
const splitStorage =
	typeof window === "undefined"
		? { getItem: () => null, setItem: () => undefined }
		: window.localStorage;

export default function AdminPage({
	locale = DEFAULT_LOCALE,
	world,
	levelId: routeLevelId,
}: {
	locale?: string;
	world?: string;
	levelId?: string;
} = {}) {
	const router = useRouter();
	// The layout is applied through each Panel's defaultSize: the Group's own defaultLayout is ignored when nested groups add panels.
	const mainSplit = useDefaultLayout({ id: "admin-main-split", storage: splitStorage, onlySaveAfterUserInteractions: true });
	const [levels, setLevels] = useState<CampaignLevelSummary[]>([]);
	const [worldDefinitions, setWorldDefinitions] = useState<
		Array<{ id: string; name: string; hidden?: boolean }>
	>([]);
	const [selectedId, setSelectedId] = useState("");
	const [requestedTab, setTab] = useState<AdminTab>("html");
	const [presentationSlideIndexes, setPresentationSlideIndexes] = useState({
		objective: 0,
		tutorial: 0,
	});
	const [runnerVersion, setVersion] =
		useState<keyof Pick<CampaignLevel, "initial" | "solution">>("initial");
	const [message, setMessage] = useState("Loading level definitions…");
	const [isSaving, setIsSaving] = useState(false);
	const [formatIssue, setFormatIssue] = useState<SourceFormatIssue | null>(
		null,
	);
	const [presentationFormatIssue, setPresentationFormatIssue] =
		useState<PresentationFormatIssue | null>(null);
	const [isFormatting, setIsFormatting] = useState(false);
	const [isReady, setIsReady] = useState(false);
	const [previewMode, setPreviewMode] = useState<
		"initial" | "solution" | "hidden"
	>("initial");
	const [gameObjectsConfig, setGameObjectsConfig] =
		useState<GameObjectsConfig | null>(null);
	const savedLevelSnapshots = useRef(new Map<string, string>());
	const [showBackground, setShowBackground] = useState(true);
	const [highlightTiles, setHighlightTiles] = useState(false);
	const [autoAnnotate, setAutoAnnotate] = useState(false);
	const [highlightSolidBorders, setHighlightSolidBorders] = useState(false);
	const [playerPreferences, setPlayerPreferences] = useState<PlayerPreferences>(
		DEFAULT_PLAYER_PREFERENCES,
	);
	const [playerPreferencesSaved, setPlayerPreferencesSaved] = useState(false);
	const [inspected, setInspected] = useState<PreviewSelection | null>(null);
	const [codePosition, setCodePosition] = useState<{
		levelId: string;
		version: "initial" | "solution";
		sourceTab: "html" | "css";
		offset: number;
	} | null>(null);
	const inspectorOpenForLayout = Boolean(inspected) && previewMode !== "hidden";
	const [cssPinned, setCssPinned] = useState(false);
	const [builderViewport, setBuilderViewport] = useState(0);
	useEffect(() => {
		setCssPinned(window.localStorage.getItem("gem-admin-css-pinned") === "true");
	}, []);
	const toggleCssPin = () =>
		setCssPinned((current) => {
			window.localStorage.setItem("gem-admin-css-pinned", String(!current));
			return !current;
		});
	const pinSplit = useDefaultLayout({
		id: "admin-code-split",
		storage: splitStorage,
		onlySaveAfterUserInteractions: true,
		panelIds: ["pinned-html", "pinned-css"],
	});
	const previewSplit = useDefaultLayout({
		id: "admin-preview-split",
		storage: splitStorage,
		onlySaveAfterUserInteractions: true,
		panelIds: inspectorOpenForLayout ? ["world", "tile-inspector"] : ["world"],
	});
	const [presetPickerOpen, setPresetPickerOpen] = useState(false);
	const [embedOpen, setEmbedOpen] = useState(false);
	const [embedVersion, setEmbedVersion] = useState<"initial" | "solution">(
		"initial",
	);
	const [embedSpeed, setEmbedSpeed] = useState(1);
	const [embedDelay, setEmbedDelay] = useState(2500);
	const [embedCopied, setEmbedCopied] = useState(false);
	const [embedDimensions, setEmbedDimensions] = useState<{
		width: number;
		height: number;
	} | null>(null);
	const [browserOrigin, setBrowserOrigin] = useState("");
	const [createLevelOpen, setCreateLevelOpen] = useState(false);
	const [createWorldId, setCreateWorldId] = useState(DEFAULT_WORLD_ID);
	const [createLevelId, setCreateLevelId] = useState("");
	const [createLevelName, setCreateLevelName] = useState("");
	const [createLevelKind, setCreateLevelKind] = useState<NonNullable<CampaignLevel["kind"]>>("runner");
	const [createLevelDescription, setCreateLevelDescription] = useState("");
	const [createLevelError, setCreateLevelError] = useState("");
	const [creatingLevel, setCreatingLevel] = useState(false);
	const previewFrameRef = useRef<HTMLDivElement>(null);
	const previewScaleRef = useRef<HTMLDivElement>(null);
	const [previewRunControlsTarget, setPreviewRunControlsTarget] =
		useState<HTMLDivElement | null>(null);
	useBodyScrollLock(presetPickerOpen || embedOpen || createLevelOpen);
	const [presetSearch, setPresetSearch] = useState("");
	const [previewPreset, setPreviewPreset] = useState<TilePreset>(PRESETS[0].id);
	const pendingLevelNavigation = useRef<string | null>(null);
	// Maps an edited level ID to the ID its files are currently saved under.
	const renamedFrom = useRef(new Map<string, string>());
	const confirmedNavigation = useRef(false);

	useEffect(() => {
		let disposed = false;
		captureProgressStore(window.location.search);
		void loadCampaignState(locale)
			.then(() => {
				if (disposed) return;
				setPlayerPreferences(
					readPlayerPreferences(locale) ?? DEFAULT_PLAYER_PREFERENCES,
				);
			})
			.catch((error: unknown) => {
				if (!disposed)
					setMessage(
						error instanceof Error
							? error.message
							: "Player preferences could not be loaded.",
					);
			});
		return () => {
			disposed = true;
		};
	}, [locale]);

	useEffect(() => {
		let disposed = false;
		void loadCampaign(locale, { includeHidden: true })
			.then(
				({
					levels: loadedLevels,
					gameObjectsConfig: config,
					worlds: loadedWorlds,
				}) => {
					if (disposed) return;
					savedLevelSnapshots.current = new Map();
					const routed = findRoutedLevel(loadedLevels, routeLevelId, world);
					const current = routed ?? loadedLevels[0];
					setLevels(loadedLevels);
					setWorldDefinitions(loadedWorlds);
					setGameObjectsConfig(config);
					setSelectedId("");
					if (current && (!routed || (world && (current.worldId ?? DEFAULT_WORLD_ID) !== world)))
						router.replace(`${adminLevelPath(locale, current)}${window.location.search}${window.location.hash}`);
					setMessage("Loaded the campaign from public level files.");
					setIsReady(true);
				},
			)
			.catch((error: unknown) => {
				if (!disposed) {
					setMessage(
						error instanceof Error ? error.message : "Could not load levels.",
					);
					setIsReady(true);
				}
			});
		return () => {
			disposed = true;
		};
	}, [locale]);

	useEffect(() => {
		if (!levels.length) return;
		const routed = findRoutedLevel(levels, routeLevelId, world);
		const target = routed ?? (!routeLevelId ? levels[0] : undefined);
		if (target && target.levelId !== selectedId) {
			const current = levels.find((level): level is EditableLevel => level.levelId === selectedId && isEditableLevel(level));
			const dirty =
				current &&
				savedLevelSnapshots.current.get(current.levelId) !==
					JSON.stringify(current);
			const alreadyConfirmed =
				pendingLevelNavigation.current === target.levelId;
			pendingLevelNavigation.current = null;
			if (
				dirty &&
				!alreadyConfirmed &&
				!window.confirm(
					"This level has unsaved changes. Leave without saving them?",
				)
			) {
				if (current) router.replace(adminLevelPath(locale, current));
				return;
			}
			if (world && (target.worldId ?? DEFAULT_WORLD_ID) !== world) {
				router.replace(`${adminLevelPath(locale, target)}${window.location.search}${window.location.hash}`);
				return;
			}
			if (isEditableLevel(target)) {
				setSelectedId(target.levelId);
				return;
			}
			let disposed = false;
			setMessage(`Loading “${levelTitleLabel(target)}”…`);
			void loadLevel(target, locale).then((loaded) => {
				if (disposed) return;
				const editable = toEditableLevel(loaded);
				savedLevelSnapshots.current.set(editable.levelId, JSON.stringify(editable));
				setLevels((currentLevels) => currentLevels.map((level) => level.levelId === target.levelId ? editable : level));
				setSelectedId(editable.levelId);
				setMessage("Loaded the level from public files.");
			}).catch((error: unknown) => {
				if (!disposed) setMessage(error instanceof Error ? error.message : "Could not load the level.");
			});
			return () => { disposed = true; };
		} else if (target && world && (target.worldId ?? DEFAULT_WORLD_ID) !== world) {
			router.replace(`${adminLevelPath(locale, target)}${window.location.search}${window.location.hash}`);
		}
	}, [levels, locale, routeLevelId, router, selectedId, world]);

	const selected = levels.find((level): level is EditableLevel => level.levelId === selectedId && isEditableLevel(level)) ?? null;
	const isQuiz = selected?.kind === "quiz";
	const [quizView, setQuizView] = useState<"quiz" | "question" | "explanation">("quiz");
	const [quizPreviewQuestionIndex, setQuizPreviewQuestionIndex] = useState(0);
	const [quizEditorView, setQuizEditorView] = useState<"options" | "question">("question");
	const quizQuestionCount = selected?.quiz?.questions.length ?? 0;
	const activeQuizPreviewQuestionIndex = Math.min(
		quizPreviewQuestionIndex,
		Math.max(quizQuestionCount - 1, 0),
	);
	const activeQuizQuestion = selected?.quiz?.questions[activeQuizPreviewQuestionIndex];
	const isBuilder = selected?.kind === "builder";
	const version = runnerVersion;
	const tab = isQuiz
		? "quiz"
		: !isQuiz && requestedTab === "quiz" ? "html" : requestedTab;
	const previewLevel = useMemo(
		() => (selected ? toCampaignLevel(selected) : null),
		[selected],
	);
	const presentationKind =
		tab === "objective" || tab === "tutorial" ? tab : null;
	const presentationSlides =
		selected && presentationKind
			? selected.presentations[presentationKind]
			: [];
	const presentationSlideIndex = presentationKind
		? Math.min(
				presentationSlideIndexes[presentationKind],
				presentationSlides.length - 1,
			)
		: 0;
	const activePresentationSlide =
		presentationSlides[presentationSlideIndex] ?? "";
	const availableWorlds = useMemo(() => {
		const worlds = new Map<string, string>();
		for (const worldDefinition of worldDefinitions)
			worlds.set(worldDefinition.id, worldDefinition.name);
		for (const level of levels) {
			const id = level.worldId ?? DEFAULT_WORLD_ID;
			worlds.set(id, level.worldName ?? id);
		}
		if (!worlds.size) worlds.set(DEFAULT_WORLD_ID, "Basic Selectors");
		return [...worlds].map(([id, name]) => ({ id, name }));
	}, [levels, worldDefinitions]);
	const currentFormatIssue =
		formatIssue &&
		selected &&
		formatIssue.levelId === selected.levelId &&
		formatIssue.version === version &&
		formatIssue.language === tab
			? formatIssue
			: null;
	const currentPresentationFormatIssue =
		presentationFormatIssue &&
		selected &&
		presentationKind &&
		presentationFormatIssue.levelId === selected.levelId &&
		presentationFormatIssue.tab === presentationKind &&
		presentationFormatIssue.slideIndex === presentationSlideIndex
			? presentationFormatIssue
			: null;
	const adminStatusMessage = currentPresentationFormatIssue
		? `MARKDOWN format error at ${currentPresentationFormatIssue.line}:${currentPresentationFormatIssue.column}: ${currentPresentationFormatIssue.message}`
		: currentFormatIssue
			? `${currentFormatIssue.language.toUpperCase()} format error at ${currentFormatIssue.line}:${currentFormatIssue.column}: ${currentFormatIssue.message}`
			: message;
	const adminStatusIsError =
		/failed|could not|error|invalid|missing|does not match|cannot/i.test(
			adminStatusMessage,
		);
	const selectVersion = (nextVersion: "initial" | "solution") => {
		setVersion(nextVersion);
		setPreviewMode((current) => (current === "hidden" ? current : nextVersion));
	};
	const embedPath = selected
		? `/gem-runner/${encodeURIComponent(locale)}/${encodeURIComponent(selected.worldId ?? DEFAULT_WORLD_ID)}/${encodeURIComponent(selected.levelId)}/embed/?${new URLSearchParams({ speed: String(embedSpeed), delay: String(embedDelay), version: embedVersion }).toString()}`
		: "";
	const embedUrl =
		browserOrigin && embedPath
			? new URL(embedPath, browserOrigin).toString()
			: embedPath;
	const embedCode =
		selected && embedDimensions
			? `<iframe src="${escapeHtmlAttribute(embedPath)}" title="${escapeHtmlAttribute(`Reference run: ${selected.shortDescription}`)}" width="${embedDimensions.width}" height="${embedDimensions.height}" loading="lazy"></iframe>`
			: "";
	const endpointWarnings = useMemo(() => {
		if (!selected || (selected.kind ?? "runner") !== "runner") return [];
		const versions = selected.source?.solutionHtml === "index.html"
			? [{ label: "Initial and Solution HTML (shared)", html: selected.initial.html }]
			: [
				{ label: "Initial HTML", html: selected.initial.html },
				{ label: "Solution HTML", html: selected.solution.html },
			];
		return versions.flatMap(({ label, html }) => {
			const missing = missingRunnerEndpoints(html);
			return missing.length ? [{ label, missing }] : [];
		});
	}, [selected]);
	const isCurrentLevelDirty =
		!!selected &&
		savedLevelSnapshots.current.get(selected.levelId) !==
			JSON.stringify(selected);
	const selectAdminLevel = (id: string) => {
		const next = levels.find((level) => level.levelId === id);
		if (!next || id === selectedId) return;
		if (
			isCurrentLevelDirty &&
			!window.confirm(
				"This level has unsaved changes. Leave without saving them?",
			)
		)
			return;
		pendingLevelNavigation.current = id;
		router.push(adminLevelPath(locale, next));
	};

	useEffect(() => {
		if (!isCurrentLevelDirty) return;
		const warnBeforeLeave = (event: BeforeUnloadEvent) => {
			if (confirmedNavigation.current) {
				confirmedNavigation.current = false;
				return;
			}
			event.preventDefault();
			event.returnValue = "";
		};
		const guardInternalLinks = (event: MouseEvent) => {
			const target = event.target;
			if (!(target instanceof Element)) return;
			const anchor = target.closest<HTMLAnchorElement>("a[href]");
			if (!anchor) return;
			const destination = new URL(anchor.href, window.location.href);
			if (
				destination.origin === window.location.origin &&
				destination.pathname !== window.location.pathname
			) {
				if (
					!window.confirm(
						"This level has unsaved changes. Leave without saving them?",
					)
				) {
					event.preventDefault();
					event.stopImmediatePropagation();
				} else {
					confirmedNavigation.current = true;
				}
			}
		};
		window.addEventListener("beforeunload", warnBeforeLeave);
		window.addEventListener("click", guardInternalLinks, true);
		return () => {
			window.removeEventListener("beforeunload", warnBeforeLeave);
			window.removeEventListener("click", guardInternalLinks, true);
		};
	}, [isCurrentLevelDirty]);

	useEffect(() => {
		setInspected(null);
	}, [selectedId, previewMode]);
	useEffect(() => {
		setCodePosition(null);
	}, [selectedId, previewMode, version, tab]);

	useEffect(() => {
		setPresentationSlideIndexes({ objective: 0, tutorial: 0 });
		setBuilderViewport(0);
		setQuizView("quiz");
		setQuizPreviewQuestionIndex(0);
		setQuizEditorView("question");
	}, [selectedId]);

	useEffect(() => {
		setQuizPreviewQuestionIndex((current) =>
			Math.min(current, Math.max(quizQuestionCount - 1, 0)),
		);
	}, [quizQuestionCount]);

	const updateSelected = (update: (level: EditableLevel) => EditableLevel) => {
		setLevels((current) =>
			current.map((level) =>
				level.levelId === selectedId && isEditableLevel(level) ? update(level) : level,
			),
		);
		setMessage("Unsaved changes");
	};

	const addQuizQuestion = () => {
		const nextIndex = quizQuestionCount;
		updateSelected((level) => ({
			...level,
			quiz: {
				...(level.quiz ?? { instructions: "Choose the best answer for each question.", questions: [] }),
				questions: [
					...(level.quiz?.questions ?? []),
					{ prompt: "New question", choices: [""], answers: [], explanation: "" },
				],
			},
		}));
		setQuizPreviewQuestionIndex(nextIndex);
		setQuizEditorView("question");
	};

	const updateQuizQuestionExample = (field: "questionExample" | "explanationExample", update: { html?: string; css?: string; renderPreview?: "yes" | "no" | "answer" }) => {
		updateSelected((level) => {
			if (!level.quiz) return level;
			return {
				...level,
				quiz: {
					...level.quiz,
					questions: level.quiz.questions.map((question, index) => index === activeQuizPreviewQuestionIndex
						? { ...question, [field]: { ...question[field], ...update } }
						: question),
				},
			};
		});
	};

	const selectPresentationSlide = (
		kind: "objective" | "tutorial",
		index: number,
	) => {
		setPresentationSlideIndexes((current) => ({ ...current, [kind]: index }));
	};

	const updatePresentationSlide = (
		kind: "objective" | "tutorial",
		index: number,
		value: string,
	) => {
		if (!selected) return;
		updateSelected((level) => ({
			...level,
			presentations: {
				...level.presentations,
				[kind]: level.presentations[kind].map((slide, slideIndex) =>
					slideIndex === index ? value : slide,
				),
			},
		}));
	};

	const addPresentationSlide = (kind: "objective" | "tutorial") => {
		if (!selected) return;
		const slides = [...selected.presentations[kind]];
		const activeIndex = Math.max(
			0,
			Math.min(presentationSlideIndexes[kind], slides.length - 1),
		);
		const insertIndex = activeIndex + 1;
		slides.splice(insertIndex, 0, "");
		updateSelected((level) => ({
			...level,
			presentations: { ...level.presentations, [kind]: slides },
		}));
		selectPresentationSlide(kind, insertIndex);
		setPresentationFormatIssue((issue) =>
			issue?.levelId === selected.levelId &&
			issue.tab === kind &&
			issue.slideIndex >= insertIndex
				? { ...issue, slideIndex: issue.slideIndex + 1 }
				: issue,
		);
	};

	const deletePresentationSlide = () => {
		if (!selected || !presentationKind || presentationSlides.length <= 1) return;
		const slides = presentationSlides.filter(
			(_, index) => index !== presentationSlideIndex,
		);
		updateSelected((level) => ({
			...level,
			presentations: { ...level.presentations, [presentationKind]: slides },
		}));
		selectPresentationSlide(
			presentationKind,
			Math.min(presentationSlideIndex, slides.length - 1),
		);
		setPresentationFormatIssue((issue) => {
			if (issue?.levelId !== selected.levelId || issue.tab !== presentationKind)
				return issue;
			if (issue.slideIndex === presentationSlideIndex) return null;
			return issue.slideIndex > presentationSlideIndex
				? { ...issue, slideIndex: issue.slideIndex - 1 }
				: issue;
		});
	};

	const reorderPresentationSlide = (from: number, to: number) => {
		if (!selected || !presentationKind || from === to) return;
		const order = presentationSlides.map((_, index) => index);
		const [moved] = order.splice(from, 1);
		order.splice(to, 0, moved);
		const slides = order.map((index) => presentationSlides[index]);
		updateSelected((level) => ({
			...level,
			presentations: { ...level.presentations, [presentationKind]: slides },
		}));
		selectPresentationSlide(
			presentationKind,
			order.indexOf(presentationSlideIndex),
		);
		setPresentationFormatIssue((issue) =>
			issue?.levelId === selected.levelId && issue.tab === presentationKind
				? { ...issue, slideIndex: order.indexOf(issue.slideIndex) }
				: issue,
		);
	};

	const handleAdminSelect = useCallback(
		(selection: PreviewSelection | null) => {
			setInspected(selection);
		},
		[],
	);

	const handleAdminReorder = useCallback(
		(move: AdminWorldMove, source: string) => {
			if (source !== selected?.[version].html) {
				setMessage("Wait for the preview to update before reordering tiles.");
				return;
			}
			const document = parseTileSource(source);
			const root = document.querySelector("main.level");
			const items = tileElements(document);
			const from = items[move.from];
			const to = items[move.to];
			if (!root || !from || !to || from.parentElement !== to.parentElement) {
				setMessage("Could not reorder these tiles in the level source.");
				return;
			}
			if (move.after ? to.nextElementSibling === from : from.nextElementSibling === to) return;
			to[move.after ? "after" : "before"](from);
			const reordered = tileElements(document);
			const html = root.outerHTML;
			setLevels((current) =>
				current.map((level) =>
					level.levelId === selectedId && isEditableLevel(level)
						? {
								...level,
								[version]: { ...level[version], html },
								...(version === "initial" &&
								level.source?.solutionHtml === "index.html"
									? { solution: { ...level.solution, html } }
									: {}),
							}
						: level,
				),
			);
			setInspected((current) => {
				if (!current) return null;
				const index = reordered.indexOf(items[current.index]);
				return index < 0 ? null : { ...current, index };
			});
			setMessage(
				"Tile order changed. Save the current level to write the changes to public files.",
			);
		},
		[selectedId, selected?.[version].html, version],
	);

	const updateCode = (
		target: keyof Pick<CampaignLevel, "initial" | "solution">,
		key: keyof LevelCodeVersion,
		value: string,
	) => {
		updateSelected((level) => {
			const next = { ...level, [target]: { ...level[target], [key]: value } };
			if (target === "solution" && level.kind === "builder") {
				next.source = {
					solutionHtml: level.source?.solutionHtml ?? "solution.html",
					solutionCss: level.source?.solutionCss ?? "solution.css",
					...(key === "html" ? { solutionHtml: "solution.html" } : { solutionCss: "solution.css" }),
				};
			}
			if (target === "initial") {
				const source = level.source ?? {
					solutionHtml: "solution.html" as const,
					solutionCss: "solution.css" as const,
				};
				const solution = { ...level.solution };
				if (key === "html" && source.solutionHtml === "index.html")
					solution.html = value;
				if (key === "css" && source.solutionCss === "index.css")
					solution.css = value;
				next.solution = solution;
			}
			return next;
		});
	};

	const setSolutionSourceUsesInitial = (
		key: keyof LevelCodeVersion,
		useInitial: boolean,
	) => {
		updateSelected((level) => {
			const source = level.source ?? {
				solutionHtml: "solution.html" as const,
				solutionCss: "solution.css" as const,
			};
			return {
				...level,
				source: {
					...source,
					...(key === "html"
						? {
								solutionHtml: useInitial
									? ("index.html" as const)
									: ("solution.html" as const),
							}
						: {
								solutionCss: useInitial
									? ("index.css" as const)
									: ("solution.css" as const),
							}),
				},
				solution: {
					...level.solution,
					[key]: useInitial ? level.initial[key] : level.solution[key],
				},
			};
		});
	};

	const formatCurrentSource = async (target: "html" | "css" | "system" = tab as "html" | "css" | "system") => {
		if (
			!selected ||
			isFormatting ||
			(target !== "html" && target !== "css" && target !== "system")
		)
			return;
		const editVersion = sourceUsesInitial(target) ? "initial" : version;
		const source = target === "system" ? (selected.systemCss ?? "") : selected[editVersion][target];
		setIsFormatting(true);
		try {
			const prettier = await import("prettier/standalone");
			const plugin =
				target === "html"
					? await import("prettier/plugins/html")
					: await import("prettier/plugins/postcss");
			const formatted = await prettier.format(source, {
				parser: target === "html" ? "html" : "css",
				plugins: [plugin],
				tabWidth: 2,
			});
			setFormatIssue((current) =>
				current?.levelId === selected.levelId &&
				current.version === version &&
				current.language === target
					? null
					: current,
			);
			if (target === "system") updateSelected((level) => ({ ...level, systemCss: formatted }));
			else updateCode(editVersion, target, formatted);
			setMessage(`${target.toUpperCase()} source formatted.`);
		} catch (error) {
			const failure = error as {
				message?: string;
				loc?: { start?: { line?: number; column?: number } };
				line?: number;
				column?: number;
			};
			const messageText =
				failure.message ?? "Prettier could not parse this source.";
			const position = messageText.match(/\((\d+):(\d+)\)/);
			const line =
				failure.loc?.start?.line ??
				failure.line ??
				(Number(position?.[1]) || 1);
			const column =
				failure.loc?.start?.column ??
				failure.column ??
				(Number(position?.[2]) || 1);
			if (target !== "system")
				setFormatIssue({
					levelId: selected.levelId,
					version,
					language: target,
					message: messageText,
					line,
					column,
				});
			setMessage(
				`${target.toUpperCase()} format error at ${line}:${column}: ${messageText}`,
			);
		} finally {
			setIsFormatting(false);
		}
	};

	const formatPresentationSlide = async () => {
		if (
			!selected ||
			!presentationKind ||
			selected.slideFormat !== "markdown" ||
			isFormatting
		)
			return;
		setIsFormatting(true);
		try {
			const prettier = await import("prettier/standalone");
			const plugin = await import("prettier/plugins/markdown");
			const formatted = await prettier.format(activePresentationSlide, {
				parser: "markdown",
				plugins: [plugin],
				tabWidth: 2,
				proseWrap: "preserve",
			});
			setPresentationFormatIssue((issue) =>
				issue?.levelId === selected.levelId &&
				issue.tab === presentationKind &&
				issue.slideIndex === presentationSlideIndex
					? null
					: issue,
			);
			updatePresentationSlide(
				presentationKind,
				presentationSlideIndex,
				formatted,
			);
		} catch (error) {
			const failure = error as {
				message?: string;
				loc?: { start?: { line?: number; column?: number } };
				line?: number;
				column?: number;
			};
			const messageText =
				failure.message ?? "Prettier could not parse this Markdown slide.";
			const position = messageText.match(/\((\d+):(\d+)\)/);
			const line =
				failure.loc?.start?.line ??
				failure.line ??
				(Number(position?.[1]) || 1);
			const column =
				failure.loc?.start?.column ??
				failure.column ??
				(Number(position?.[2]) || 1);
			setPresentationFormatIssue({
				levelId: selected.levelId,
				tab: presentationKind,
				slideIndex: presentationSlideIndex,
				message: messageText,
				line,
				column,
			});
			setMessage(`Markdown format error at ${line}:${column}: ${messageText}`);
		} finally {
			setIsFormatting(false);
		}
	};

	const mutateInspected = (
		mutate: (element: HTMLElement, document: Document) => void,
	) => {
		if (!inspected || !selected) return;
		const result = applyTileMutation(
			selected[editVersion].html,
			inspected.index,
			mutate,
		);
		if (!result) {
			setMessage("Could not find the selected element in the level source.");
			return;
		}
		updateCode(editVersion, "html", result.html);
		const sizeNode = result.element.matches(".block,.spacer")
			? result.element
			: result.element.querySelector<HTMLElement>(".block");
		setInspected((current) =>
			current
				? {
						...current,
						tagName: result.element.tagName.toLowerCase(),
						id: result.element.id,
						className: result.element.className,
						style: result.element.getAttribute("style") ?? "",
						src: (result.element.matches("img") ? result.element : result.element.querySelector("img"))?.getAttribute("src") ?? "",
						text:
							result.element.querySelector<HTMLElement>(":scope > .tile-label")
								?.textContent ?? directTileText(result.element),
						outerHTML: result.element.outerHTML,
						size: sizeNode
							? (TILE_SIZES.find((size) => sizeNode.classList.contains(size)) ??
								"m")
							: "",
					}
				: current,
		);
	};

	const insertTileAfterInspected = () => {
		if (!inspected || !selected) return;
		const document = parseTileSource(selected[editVersion].html);
		const root = document.querySelector("main.level");
		const current = tileElements(document)[inspected.index];
		if (!root || !current) {
			setMessage("Could not find the selected element in the level source.");
			return;
		}
		const ownerTile = current.closest<HTMLElement>(".tile") ?? current;
		const container = ownerTile.parentElement;
		if (!container) return;
		const inserted = document.createElement("div");
		inserted.className = "block m";
		let id = `${selected.levelId}-tile-${tileElements(document).length + 1}`;
		let suffix = 1;
		while (document.getElementById(id))
			id = `${selected.levelId}-tile-${tileElements(document).length + 1}-${suffix++}`;
		inserted.id = id;
		container.insertBefore(inserted, ownerTile.nextSibling);
		const index = tileElements(document).indexOf(inserted);
		updateCode(editVersion, "html", root.outerHTML);
		setInspected({
			index,
			tagName: "div",
			id,
			className: "block m",
			style: "",
			src: "",
			text: "",
			outerHTML: inserted.outerHTML,
			computed: [],
			parentClass: container.className,
			size: "m",
		});
		setMessage(
			"Inserted a new tile after the selected tile. Save the current level to write the change to public files.",
		);
	};

	const deleteInspectedTile = () => {
		if (!inspected || !selected) return;
		const document = parseTileSource(selected[editVersion].html);
		const root = document.querySelector("main.level");
		const current = tileElements(document)[inspected.index];
		if (!root || !current) {
			setMessage("Could not find the selected element in the level source.");
			return;
		}
		const ownerTile = current.closest<HTMLElement>(".tile") ?? current;
		const deletedLabel = ownerTile.id
			? `#${ownerTile.id}`
			: ownerTile.className || "tile";
		ownerTile.remove();
		updateCode(editVersion, "html", root.outerHTML);
		setInspected(null);
		setPresetPickerOpen(false);
		setMessage(
			`Deleted ${deletedLabel}. Save the current level to write the change to public files.`,
		);
	};

	const setInspectedText = (value: string) =>
		mutateInspected((element, document) => {
			let label = element.querySelector<HTMLElement>(":scope > .tile-label");
			if (!label && directTileText(element)) {
				const nodes = Array.from(element.childNodes).filter((node) => node.nodeType === 3);
				const text = nodes.find((node) => node.textContent?.trim());
				for (const node of nodes) {
					if (node === text) node.textContent = value;
					else if (node.textContent?.trim()) node.remove();
				}
				return;
			}
			if (!value) {
				label?.remove();
				return;
			}
			if (!label) {
				label = document.createElement("span");
				label.className = "tile-label";
				element.append(label);
			}
			label.textContent = value;
		});

	const setInspectedImageSource = (value: string) =>
		mutateInspected((element) => {
			const image = element.matches("img") ? element : element.querySelector("img");
			if (image) image.setAttribute("src", value);
		});

	const setInspectedSize = (size: string) =>
		mutateInspected((element) => {
			const target = element.matches(".block,.spacer")
				? element
				: element.querySelector<HTMLElement>(".block");
			if (target) {
				target.classList.remove(...TILE_SIZES);
				target.classList.add(size);
			} else {
				const width =
					(
						{
							xxs: 20,
							xs: 30,
							s: 40,
							m: 50,
							l: 75,
							xl: 110,
							xxl: 220,
						} as Record<string, number>
					)[size] ?? 50;
				element.style.width = `${width}px`;
				element.style.height = `${width}px`;
			}
		});

	const applyPreset = (preset: TilePreset) => {
		if (!inspected || !selected) return;
		const result = applyTileMutation(
			selected[editVersion].html,
			inspected.index,
			(element, document) => {
				const replacement = makePreset(document, preset, element.id);
				element.replaceWith(replacement);
			},
		);
		if (!result) {
			setMessage("Could not find the selected element in the level source.");
			return;
		}
		updateCode(editVersion, "html", result.html);
		setInspected((current) =>
			current
				? { ...current, className: "", style: "", outerHTML: "" }
				: current,
		);
		setPresetPickerOpen(false);
		setMessage(
			`Applied ${PRESETS.find((entry) => entry.id === preset)?.name} preset. Save the current level to write the change to public files.`,
		);
	};

	const filteredPresets = PRESETS.filter((preset) =>
		`${preset.name} ${preset.description} ${preset.id}`
			.toLowerCase()
			.includes(presetSearch.toLowerCase()),
	);
	const activePreviewPreset =
		filteredPresets.find((preset) => preset.id === previewPreset) ??
		filteredPresets[0];
	const openPresetPicker = () => {
		setPresetSearch("");
		setPreviewPreset(PRESETS[0].id);
		setPresetPickerOpen(true);
	};

	const reorderLevel = async (
		sourceId: string,
		targetWorldId: string,
		targetId: string | null,
		position: "before" | "after",
	) => {
		if (!sourceId || sourceId === targetId) return;
		const sourceLevel = levels.find((level) => level.levelId === sourceId);
		if (!sourceLevel) return;
		if (((sourceLevel.worldId ?? DEFAULT_WORLD_ID) === "examples") !== (targetWorldId === "examples")) {
			setMessage("Levels cannot move between Examples and other worlds because their files use different locations.");
			return;
		}
		const targetWorld = levels.find(
			(level) => (level.worldId ?? DEFAULT_WORLD_ID) === targetWorldId,
		);
		const worldName = targetWorld?.worldName ?? worldDefinitions.find((entry) => entry.id === targetWorldId)?.name ?? targetWorldId;
		const next = moveLevel(levels, sourceId, targetWorldId, targetId, position, DEFAULT_WORLD_ID, worldName);
		if (next === levels) return;
		const moved = next.find((level) => level.levelId === sourceId);
		if (!moved) return;
		setLevels(next);
		setMessage("Saving level order…");
		try {
			const worldOrder = [
				...new Set([
					...worldDefinitions.map((world) => world.id),
					...levels.map((level) => level.worldId ?? DEFAULT_WORLD_ID),
					targetWorldId,
				]),
			];
			const response = await fetch(
				`/api/level-order/${encodeURIComponent(locale)}/`,
				{
					method: "PUT",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						worlds: worldOrder.map((id) => ({
							id,
							levels: next
								.filter((level) => (level.worldId ?? DEFAULT_WORLD_ID) === id)
								.map((level) => ({
									id: level.levelId,
									name: level.title,
									shortDescription: level.shortDescription,
								})),
						})),
					}),
				},
			);
			const result = (await response.json()) as { error?: string };
			if (!response.ok)
				throw new Error(result.error ?? "Could not save level order.");
			const previousSnapshot = savedLevelSnapshots.current.get(sourceId);
			if (previousSnapshot) {
				const baseline = JSON.parse(previousSnapshot) as EditableLevel;
				baseline.worldId = targetWorldId;
				baseline.worldName = moved.worldName;
				savedLevelSnapshots.current.set(sourceId, JSON.stringify(baseline));
			}
			if (
				sourceId === selectedId &&
				(sourceLevel.worldId ?? DEFAULT_WORLD_ID) !== targetWorldId
			) {
				router.replace(adminLevelPath(locale, moved));
			}
			setMessage("Level order saved to levels.json.");
		} catch (error) {
			setLevels((current) => {
				const byId = new Map(current.map((level) => [level.levelId, level]));
				const restored = levels.flatMap((previous) => {
					const level = byId.get(previous.levelId);
					if (!level) return [];
					byId.delete(previous.levelId);
					return [level.levelId === sourceId
						? { ...level, worldId: previous.worldId, worldName: previous.worldName }
						: level];
				});
				return [...restored, ...byId.values()];
			});
			setMessage(
				error instanceof Error ? error.message : "Could not save level order.",
			);
		}
	};

	const deleteSelectedLevel = async () => {
		if (!selected || isSaving) return;
		const target = selected;
		const world = target.worldId ?? DEFAULT_WORLD_ID;
		if (
			!window.confirm(
				`Delete “${levelTitleLabel(target)}” (${target.levelId})?\n\nThis permanently removes all of its files and de-registers it from the game. This cannot be undone.`,
			)
		)
			return;
		setMessage("Deleting level…");
		try {
			const response = await fetch(
				`/api/levels/${encodeURIComponent(locale)}/${encodeURIComponent(world)}/${encodeURIComponent(target.levelId)}/`,
				{ method: "DELETE" },
			);
			const result = (await response.json()) as { error?: string };
			if (!response.ok) throw new Error(result.error ?? "Could not delete the level.");
			const index = levels.findIndex((level) => level.levelId === target.levelId);
			const remaining = levels.filter((level) => level.levelId !== target.levelId);
			const next = remaining[Math.min(index, remaining.length - 1)];
			savedLevelSnapshots.current.delete(target.levelId);
			renamedFrom.current.delete(target.levelId);
			setLevels(remaining);
			if (next) {
				pendingLevelNavigation.current = next.levelId;
				setSelectedId("");
				router.replace(adminLevelPath(locale, next));
			} else {
				setSelectedId("");
			}
			setMessage(`Deleted “${levelTitleLabel(target)}”.`);
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Could not delete the level.");
		}
	};

	const editVersion = version;
	const codeHighlight = useMemo(() => {
		if (!selected || !codePosition || codePosition.levelId !== selected.levelId || codePosition.version !== version) return null;
		const source = selected[version];
		if (codePosition.sourceTab === "html") {
			const index = htmlWorldElementIndexAtOffset(source.html, codePosition.offset);
			return { selector: null, indexes: index === null ? [] : [index] };
		}
		return { selector: cssSelectorAtOffset(source.css, codePosition.offset), indexes: [] };
	}, [codePosition, selected?.levelId, version, selected?.[version].html, selected?.[version].css]);
	const previewVersionLabel = version === "solution" ? "Solution" : "Initial";
	const sourceUsesInitial = (source: AdminTab) =>
		Boolean(
			selected &&
				!isBuilder && version === "solution" &&
				(source === "html"
					? selected.source?.solutionHtml === "index.html"
					: source === "css" && selected.source?.solutionCss === "index.css"),
		);
	const solutionUsesInitial = sourceUsesInitial(tab);
	const editorBudget = selected ? measureLearnerBudget(selected, selected[version]) : null;

	const openCreateLevel = () => {
		const initialWorldId =
			selected?.worldId ?? availableWorlds[0]?.id ?? DEFAULT_WORLD_ID;
		setCreateWorldId(initialWorldId);
		setCreateLevelId(suggestLevelId(levels, initialWorldId));
		setCreateLevelName("");
		setCreateLevelKind("runner");
		setCreateLevelDescription("");
		setCreateLevelError("");
		setCreateLevelOpen(true);
	};

	const submitCreateLevel = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const id = createLevelId.trim().toLowerCase();
		const title = createLevelName.trim();
		const shortDescription = createLevelDescription.trim();
		if (
			!/^[0-9]{2}-[0-9]{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
			Number(id.slice(3, 5)) < 1
		) {
			setCreateLevelError(
				"Use the XX-YY-ID format, such as 01-03-class-selectors.",
			);
			return;
		}
		if (levels.some((level) => level.levelId.toLowerCase() === id)) {
			setCreateLevelError(`Level ID “${id}” is already in use.`);
			return;
		}
		if (
			isCurrentLevelDirty &&
			!window.confirm(
				"This level has unsaved changes. Leave without saving them?",
			)
		)
			return;
		const worldName =
			availableWorlds.find((entry) => entry.id === createWorldId)?.name ??
			createWorldId;
		const sequence = Number(id.slice(3, 5));
		const level: CampaignLevel = {
			...createBlankLevel(sequence),
			levelId: id,
			worldId: createWorldId,
			worldName,
			title,
			shortDescription,
			kind: createLevelKind,
			...(createLevelKind === "quiz" ? { quiz: { instructions: "Choose the best answer for each question.", questions: [] } } : {}),
			...(createLevelKind === "builder" ? { initial: { html: "", css: "" }, solution: { html: "", css: "" } } : {}),
		};
		setCreatingLevel(true);
		setCreateLevelError("");
		try {
			const response = await fetch(
				`/api/levels/${encodeURIComponent(locale)}/`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ worldId: createWorldId, level }),
				},
			);
			const result = (await response.json()) as { error?: string };
			if (!response.ok)
				throw new Error(
					result.error ?? "Could not create the public level files.",
				);
			const editableLevel = toEditableLevel(level);
			setLevels((current) => [...current, editableLevel]);
			savedLevelSnapshots.current.set(
				level.levelId,
				JSON.stringify(editableLevel),
			);
			pendingLevelNavigation.current = level.levelId;
			setSelectedId(level.levelId);
			setVersion("initial");
			setTab("html");
			setCreateLevelOpen(false);
			router.push(adminLevelPath(locale, level));
			setMessage(`Created “${title}” in public level files.`);
		} catch (error) {
			setCreateLevelError(
				error instanceof Error ? error.message : "Could not create the level.",
			);
		} finally {
			setCreatingLevel(false);
		}
	};

	const livePlaybackSource = selected?.[editVersion];
	const [debouncedPlayback, setDebouncedPlayback] = useState<{
		key: string;
		source: typeof livePlaybackSource;
	}>({ key: "", source: undefined });
	const playbackKey = `${selectedId}-${editVersion}`;
	useEffect(() => {
		const timer = window.setTimeout(
			() => setDebouncedPlayback({ key: playbackKey, source: livePlaybackSource }),
			350,
		);
		return () => window.clearTimeout(timer);
	}, [playbackKey, livePlaybackSource]);
	// Use the live source immediately when switching level or version.
	const debouncedPlaybackSource =
		debouncedPlayback.key === playbackKey ? debouncedPlayback.source : undefined;

	// Shrink the world preview to fit the pane instead of cropping it.
	useEffect(() => {
		const frame = previewFrameRef.current;
		const content = previewScaleRef.current;
		if (!frame || !content) return;
		const fit = () => {
			content.style.zoom = "1";
			const natural = content.scrollHeight;
			const scale = natural > 0 ? Math.min(1, frame.clientHeight / natural) : 1;
			content.style.zoom = String(scale);
		};
		const observer = new ResizeObserver(fit);
		observer.observe(frame);
		observer.observe(content);
		fit();
		return () => observer.disconnect();
	}, [previewMode, selectedId, editVersion, previewLevel]);

	const save = async () => {
		if (!selected || isSaving) return;
		const savedId = renamedFrom.current.get(selected.levelId) ?? selected.levelId;
		const isRename = savedId !== selected.levelId;
		if (isRename && levels.some((level) => level !== selected && level.levelId === selected.levelId)) {
			setMessage(`Level ID “${selected.levelId}” is already in use.`);
			return;
		}
		// Embedded previews point at the level route, so follow the new ID.
		const retarget = (slide: string) =>
			slide.split(`/${selected.worldId ?? DEFAULT_WORLD_ID}/${savedId}/embed`)
				.join(`/${selected.worldId ?? DEFAULT_WORLD_ID}/${selected.levelId}/embed`);
		const editable: EditableLevel = isRename
			? {
					...selected,
					presentations: {
						objective: selected.presentations.objective.map(retarget),
						tutorial: selected.presentations.tutorial.map(retarget),
					},
				}
			: selected;
		const levelToSave = toCampaignLevel(editable);
		setIsSaving(true);
		setMessage(`Saving “${levelTitleLabel(levelToSave)}” to public level files…`);
		try {
			levelToSave.learningObjectives = levelToSave.learningObjectives.map((objective) => objective.trim()).filter(Boolean);
			if (!levelToSave.learningObjectives.length)
				throw new Error("Add at least one learning objective in Options.");
			if (levelToSave.kind === "quiz") {
				const questions = levelToSave.quiz?.questions ?? [];
				if (!questions.length) throw new Error("Add at least one quiz question.");
				const invalid = questions.findIndex((question) =>
					!question.prompt.trim() || question.choices.some((choice) => !choice.trim())
					|| !correctQuizChoices(question).length,
				);
				if (invalid >= 0)
					throw new Error(`Question ${invalid + 1} needs a prompt, non-empty options, and at least one correct option.`);
			}
			if (levelToSave.kind === "builder") {
				const builder = levelToSave.builder;
				if (!builder?.viewports.length) throw new Error("Add at least one builder viewport in Options.");
				if (!levelToSave.solution.html.trim()) throw new Error("Enter the expected design HTML first.");
				setMessage("Capturing builder reference images and masks…");
				const references = [];
				for (const viewport of builder.viewports) {
					const initialImage = await captureBuilderImage(levelToSave.initial, viewport, levelToSave.contentVersion);
					const image = await captureBuilderImage(levelToSave.solution, viewport, levelToSave.contentVersion);
					references.push({
						...viewport,
						image,
						mask: await createBuilderMask(initialImage, image),
					});
				}
				levelToSave.builder = { ...builder, references };
			}
			const response = await fetch(
				`/api/levels/${encodeURIComponent(locale)}/${encodeURIComponent(levelToSave.worldId ?? DEFAULT_WORLD_ID)}/${encodeURIComponent(savedId)}/`,
				{
					method: "PUT",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(levelToSave),
				},
			);
			const result = (await response.json()) as { error?: string };
			if (!response.ok)
				throw new Error(
					result.error ?? "Could not save the public level files.",
				);
			const verifyResponse = await fetch(
				`/api/levels/${encodeURIComponent(locale)}/${encodeURIComponent(levelToSave.worldId ?? DEFAULT_WORLD_ID)}/${encodeURIComponent(levelToSave.levelId)}/?verify=${Date.now()}`,
				{ cache: "no-store" },
			);
			if (!verifyResponse.ok)
				throw new Error(
					"The save completed but public files could not be verified.",
				);
			const persisted = (await verifyResponse.json()) as CampaignLevel;
			const sourcesMatch =
				(["initial", "solution"] as const).every(
					(key) =>
						persisted[key]?.html === levelToSave[key].html &&
						persisted[key]?.css === levelToSave[key].css,
				) &&
				persisted.objectiveHtml === levelToSave.objectiveHtml &&
				persisted.tutorialHtml === levelToSave.tutorialHtml &&
				JSON.stringify(persisted.learningObjectives) === JSON.stringify(levelToSave.learningObjectives) &&
				persisted.source?.solutionHtml ===
					(levelToSave.source?.solutionHtml ?? "solution.html") &&
				persisted.source?.solutionCss ===
					(levelToSave.source?.solutionCss ?? "solution.css");
			if (!sourcesMatch)
				throw new Error(
					"Public files do not contain all learning objectives and initial, solution, objective, and tutorial sources.",
				);
			if (levelToSave.kind === "quiz" && JSON.stringify(persisted.quiz) !== JSON.stringify(levelToSave.quiz))
				throw new Error("The saved quiz could not be verified.");
			if (levelToSave.kind === "builder") {
				const references = persisted.builder?.references;
				const captured = levelToSave.builder?.references;
				if (!references || !captured || references.length !== captured.length)
					throw new Error("Saved builder reference images and masks could not be verified.");
				await Promise.all(references.map(async (reference, index) => {
					const original = captured[index];
					if (reference.width !== original.width || reference.height !== original.height)
						throw new Error("A saved builder reference has incorrect dimensions.");
					for (const field of ["image", "mask"] as const) {
						const saved = reference[field];
						const expected = original[field];
						if (!saved?.startsWith("/game/") || !expected)
							throw new Error(`The saved builder ${field} is not a public asset.`);
						const [response, capturedResponse] = await Promise.all([
							fetch(withBuilderAssetVersion(saved, persisted.contentVersion), { cache: "no-store" }),
							fetch(expected),
						]);
						if (!response.ok || !capturedResponse.ok)
							throw new Error(`The saved builder ${field} could not be loaded.`);
						const [bytes, originalBytes] = await Promise.all([response.arrayBuffer(), capturedResponse.arrayBuffer()]);
						const actual = new Uint8Array(bytes);
						const wanted = new Uint8Array(originalBytes);
						if (actual.length !== wanted.length || !actual.every((value, i) => value === wanted[i]))
							throw new Error(`The saved builder ${field} does not match the capture.`);
					}
				}));
				const builder = { ...levelToSave.builder, references };
				savedLevelSnapshots.current.set(levelToSave.levelId, JSON.stringify({ ...editable, builder, contentVersion: persisted.contentVersion }));
				setLevels((current) => current.map((level) =>
					level.levelId === selected.levelId && isEditableLevel(level) && level.kind === "builder" && level.builder
						? { ...level, contentVersion: persisted.contentVersion, builder: { ...level.builder, references } }
						: level,
				));
			} else {
				savedLevelSnapshots.current.set(levelToSave.levelId, JSON.stringify(editable));
			}
			if (isRename) {
				savedLevelSnapshots.current.delete(savedId);
				renamedFrom.current.delete(levelToSave.levelId);
				setLevels((current) =>
					current.map((level) => (level.levelId === levelToSave.levelId ? { ...editable, contentVersion: persisted.contentVersion, builder: persisted.builder } : level)),
				);
				router.replace(adminLevelPath(locale, editable));
			}
			setMessage(levelToSave.kind === "builder"
				? `Saved “${levelTitleLabel(levelToSave)}” and its comparison images and masks.`
				: `Saved “${levelTitleLabel(levelToSave)}” to public files.`);
		} catch (error) {
			setMessage(
				error instanceof Error
					? `Public-file save failed: ${error.message}`
					: "Public-file save failed.",
			);
		} finally {
			setIsSaving(false);
		}
	};

	useEffect(() => {
		const handleSaveShortcut = (event: KeyboardEvent) => {
			if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "s")
				return;
			event.preventDefault();
			event.stopPropagation();
			void save();
		};
		window.addEventListener("keydown", handleSaveShortcut, true);
		return () =>
			window.removeEventListener("keydown", handleSaveShortcut, true);
	}, [save]);

	const saveAdminPlayerPreferences = async () => {
		const next = { ...playerPreferences, name: playerPreferences.name.trim() };
		try {
			await persistPlayerPreferences(next, locale);
			setPlayerPreferences(next);
			setPlayerPreferencesSaved(true);
			setMessage("Player preferences saved.");
		} catch {
			setPlayerPreferencesSaved(false);
			setMessage("Player preferences could not be saved. Please try again.");
		}
	};

	const codeEditorTabs: Array<[AdminTab, string]> = [
		["html", "HTML"],
		["css", "CSS"],
		...(isBuilder ? [] : [["system", "System CSS"] as [AdminTab, string]]),
		["rules", "Rules"],
	];
	const budgetTabs = cssPinned ? (
		<PinnedCodeTab
			items={(["html", "css"] as const).map((key) => ({
				label: key.toUpperCase(),
				readOnly: key === "html" ? selected?.restrictions.readonlyHtml : selected?.restrictions.readonlyCss,
				spent: editorBudget?.[key]?.spent ?? 0,
				budget: editorBudget?.[key]?.budget ?? 0,
			}))}
			onUnpin={toggleCssPin}
			active={tab === "html" || tab === "css"}
			onClick={() => {
				if (tab !== "html" && tab !== "css") setTab("html");
			}}
		/>
	) : (
		(["html", "css"] as const).map((key) => {
			const usage = editorBudget?.[key];
			return (
				<BudgetTabButton
					key={key}
					label={key.toUpperCase()}
					readOnly={key === "html" ? selected?.restrictions.readonlyHtml : selected?.restrictions.readonlyCss}
					spent={usage?.spent ?? 0}
					budget={usage?.budget ?? 0}
					detail={
						key === "html"
							? `${editorBudget?.html?.baseline ?? 0} starter HTML points excluded from usage and budget`
							: `${editorBudget?.css?.selectors ?? 0} selectors × ${BUDGET_COSTS.cssSelector} · ${editorBudget?.css?.parameters ?? 0} parameters × ${BUDGET_COSTS.cssParameter}`
					}
					active={tab === key}
					onClick={() => setTab(key)}
					onTogglePin={key === "css" ? toggleCssPin : undefined}
				/>
			);
		})
	);
	const presentationTabs: Array<[AdminTab, string]> = [
		["tutorial", "Tutorial"],
		["objective", "Objectives"],
	];
	const renderSourceEditor = (sourceTab: "html" | "css" | "system") => selected && (
		<section className={styles.monacoPane}>
									<div className={styles.sourceToolbar}>
										<strong>{sourceTab === "system" ? "SYSTEM CSS" : `${sourceTab.toUpperCase()} SOURCE`}</strong>
										<div>
											<span>{sourceTab === "system" ? "Hidden from learners · applies to every version" : `Editing ${previewVersionLabel}`}</span>
											{!isBuilder && version === "solution" &&
												(sourceTab === "html" || sourceTab === "css") && (
													<label
														className={styles.sameAsInitial}
														title={`Use the initial ${sourceTab.toUpperCase()} source for the solution`}
													>
														<input
															type="checkbox"
															checked={
																sourceTab === "html"
																	? selected.source?.solutionHtml ===
																		"index.html"
																	: selected.source?.solutionCss === "index.css"
															}
															onChange={(event) =>
																setSolutionSourceUsesInitial(
																	sourceTab,
																	event.target.checked,
																)
															}
														/>
														<span>Same as initial</span>
													</label>
												)}
											<button
												type="button"
												className={styles.formatButton}
												onClick={() => void formatCurrentSource(sourceTab)}
												disabled={isFormatting}
												title={`Format ${sourceTab.toUpperCase()} with Prettier`}
											>
												{isFormatting ? "Formatting…" : "Format"}
											</button>
										</div>
									</div>
									{sourceUsesInitial(sourceTab) && (
										<div className={styles.sameAsInitialNotice} role="status">
											This solution uses the initial {sourceTab.toUpperCase()} source.
											Edits change the initial source. Uncheck “Same as initial” to
											edit a separate solution source.
										</div>
									)}
									<div className={styles.monacoSurface}>
										<RestrictedCodeEditor
											restrictions={selected.restrictions}
											unchecked={sourceTab === "system"}
											key={`${selected.levelId}-${sourceTab === "system" ? "system" : version}-${sourceTab}`}
											path={sourceTab === "system"
												? `inmemory://gem-runner-admin/${selected.levelId}/system.css`
												: `inmemory://gem-runner-admin/${selected.levelId}/${version}.${sourceTab}`}
											language={sourceTab === "system" ? "css" : sourceTab}
											value={sourceTab === "system" ? (selected.systemCss ?? "") : selected[sourceUsesInitial(sourceTab) ? "initial" : version][sourceTab]}
											formatError={sourceTab === tab ? currentFormatIssue : null}
											spellcheck={version === "solution"}
											onCursorPositionChange={(offset) => {
												if (offset === null || sourceTab === "system") {
													setCodePosition(null);
													return;
												}
												setCodePosition({ levelId: selected.levelId, version, sourceTab, offset });
											}}
											onChange={(value) => {
												if (sourceTab === "system") {
													updateSelected((level) => ({ ...level, systemCss: value }));
													return;
												}
												setFormatIssue((current) =>
													current?.levelId === selected.levelId &&
													current.version === version &&
													current.language === sourceTab
														? null
														: current,
												);
												if (sourceTab === "html") setInspected(null);
												updateCode(sourceUsesInitial(sourceTab) ? "initial" : version, sourceTab, value);
											}}
										/>
									</div>
								</section>
	);

	const renderAdminTab = ([value, label]: [AdminTab, string]) => {
		return (
			<button
				key={value}
				type="button"
				aria-pressed={tab === value}
				className={tab === value ? styles.adminTabActive : ""}
				onClick={() => setTab(value)}
			>
				<AdminTabIcon name={value} />
				<span>{label}</span>
			</button>
		);
	};

	const gameOptions = selected && (
		<div className={styles.adminGameOptions}>
			<GameOptionsTabs
				preferences={playerPreferences}
				onPreferencesChange={(next) => {
					setPlayerPreferences(next);
					setPlayerPreferencesSaved(false);
				}}
				preferencesSaved={playerPreferencesSaved}
				onSavePreferences={saveAdminPlayerPreferences}
				levelOptions={
					<LevelOptionsForm
						level={selected}
						onDelete={() => void deleteSelectedLevel()}
						onChange={(next) => {
							if (next.levelId !== selectedId) {
								const saved = renamedFrom.current.get(selectedId) ?? selectedId;
								renamedFrom.current.delete(selectedId);
								if (next.levelId !== saved)
									renamedFrom.current.set(next.levelId, saved);
								setSelectedId(next.levelId);
							}
							updateSelected(() => next);
						}}
					/>
				}
				showBackground={showBackground}
				onShowBackgroundChange={setShowBackground}
				highlightSolidBorders={highlightSolidBorders}
				onHighlightSolidBordersChange={setHighlightSolidBorders}
				highlightTiles={highlightTiles}
				onHighlightTilesChange={setHighlightTiles}
				autoAnnotate={autoAnnotate}
				onAutoAnnotateChange={setAutoAnnotate}
			/>
		</div>
	);

	const tabContent = selected ? (
		<>
						{(tab === "html" || tab === "css" || tab === "system") && (
							<div className={styles.sourceEditorLayout}>
								{renderSourceEditor(tab)}
							</div>
						)}

						{tab === "rules" && (
							<LevelRulesPanel
								allowedSelectors={selected.restrictions.allowedSelectors ?? []}
								allowedProperties={selected.restrictions.allowedProperties ?? []}
								forbiddenSelectors={selected.restrictions.forbiddenSelectors.filter((entry) => entry.trim())}
								forbiddenProperties={selected.restrictions.forbiddenProperties.filter((entry) => entry.trim())}
								readonlyHtml={selected.restrictions.readonlyHtml}
								readonlyCss={selected.restrictions.readonlyCss}
							/>
						)}

						{(tab === "objective" || tab === "tutorial") && (
							<div className={styles.presentationEditorLayout}>
								<section className={styles.monacoPane}>
									<div className={styles.sourceToolbar}>
										<strong>
											{tab.toUpperCase()} SLIDE{" "}
											{selected.slideFormat === "markdown"
												? "MARKDOWN"
												: "HTML"}
										</strong>
										<SlidePicker
											key={`${selected.levelId}-${tab}`}
											label={`${tab} slides`}
											count={presentationSlides.length}
											activeIndex={presentationSlideIndex}
											disabled={isFormatting}
											onSelect={(index) => selectPresentationSlide(tab, index)}
											onReorder={reorderPresentationSlide}
										>
											<button
												type="button"
												className={styles.addSlideButton}
												title="Add Slide"
												aria-label="Add Slide"
												onClick={() =>
													presentationKind &&
													addPresentationSlide(presentationKind)
												}
											>
												+
											</button>
											<button
												type="button"
												className={styles.deleteSlideButton}
												title={
													presentationSlides.length <= 1
														? "Keep at least one slide"
														: "Delete active slide"
												}
												aria-label="Delete active slide"
												disabled={isFormatting || presentationSlides.length <= 1}
												onClick={deletePresentationSlide}
											>
												<svg
													aria-hidden="true"
													viewBox="0 0 16 16"
													width="15"
													height="15"
													fill="none"
													stroke="currentColor"
													strokeWidth="1.5"
													strokeLinecap="round"
													strokeLinejoin="round"
												>
													<path d="M2 4h12M6 4V2h4v2M4 4l.75 10h6.5L12 4M6.5 7v4M9.5 7v4" />
												</svg>
											</button>
											{selected.slideFormat === "markdown" && (
												<button
													type="button"
													className={styles.formatButton}
													onClick={() => void formatPresentationSlide()}
													disabled={isFormatting}
													title="Format this Markdown slide with Prettier"
												>
													{isFormatting ? "Formatting…" : "Format"}
												</button>
											)}
										</SlidePicker>
									</div>
									<div className={styles.monacoSurface}>
										<MonacoCode
											language={
												selected.slideFormat === "markdown"
													? "markdown"
													: "html"
											}
											value={activePresentationSlide}
											formatError={currentPresentationFormatIssue}
											spellcheck
											onChange={(value) => {
												if (!presentationKind) return;
												setPresentationFormatIssue((issue) =>
													issue?.levelId === selected.levelId &&
													issue.tab === presentationKind &&
													issue.slideIndex === presentationSlideIndex
														? null
														: issue,
												);
												updatePresentationSlide(
													presentationKind,
													presentationSlideIndex,
													value,
												);
											}}
										/>
									</div>
								</section>
								<section className={styles.previewPane}>
									<div className={styles.sourceToolbar}>
										<strong>REVEAL.JS PREVIEW</strong>
									</div>
									<PresentationPreview
										wide
										source={presentationSlides}
										format={selected.slideFormat}
										delay={650}
										contentVersion={selected.contentVersion}
										rememberCurrentSlide
										activeSlideIndex={presentationSlideIndex}
										onActiveSlideChange={(index) =>
											presentationKind &&
											selectPresentationSlide(presentationKind, index)
										}
									/>
								</section>
							</div>
						)}

						{tab === "quiz" && (
							<div className={quizStyles.adminQuizTab}>
								<div className={quizStyles.adminQuizSplit}>
									<div className={quizStyles.adminQuizExample}>
										<div className={quizStyles.adminQuizModes} role="group" aria-label="Quiz example source">
											{(["quiz", "question", "explanation"] as const).map((view) => (
												<button type="button" key={view} aria-pressed={quizView === view} onClick={() => setQuizView(view)}>{view[0].toUpperCase() + view.slice(1)}</button>
											))}
										</div>
										{quizView === "quiz" ? (
											<QuizExample
												example={selected.quiz?.example ?? { title: "Worked example", html: "", css: "" }}
												onChange={(example) => updateSelected((level) => ({ ...level, quiz: { ...(level.quiz ?? { instructions: "", questions: [] }), example } }))}
											/>
										) : activeQuizQuestion ? (() => {
											const field = quizView === "question" ? "questionExample" : "explanationExample";
											const label = quizView === "question" ? "Question" : "Explanation";
											const example = activeQuizQuestion[field];
											const original = quizView === "question"
												? resolveQuizExample(selected.quiz?.example, undefined)
												: resolveQuizExample(selected.quiz?.example, activeQuizQuestion.questionExample);
											return <section className={quizStyles.exampleSection} aria-label={`${label} example editor`}>
												<header className={quizStyles.exampleHeader}>
													<div><span className={quizStyles.eyebrow}>{label.toUpperCase()} EXAMPLE</span>
														<p>Blank sources inherit from {quizView === "question" ? "the quiz example" : "the question example, then the quiz example"}.</p>
													</div>
													{quizView === "question" && <label className={quizStyles.adminPreviewSetting}>Render preview
														<select value={activeQuizQuestion.questionExample?.renderPreview ?? "yes"} onChange={(event) => {
															const value = event.target.value;
															if (value === "yes" || value === "no" || value === "answer") updateQuizQuestionExample("questionExample", { renderPreview: value });
														}}>
															<option value="yes">Always</option>
															<option value="no">Never</option>
															<option value="answer">After answer</option>
														</select>
													</label>}
												</header>
												<AdminQuizExampleWorkspace
													key={`${selected.levelId}-${activeQuizPreviewQuestionIndex}-${field}`}
													label={label}
													original={original}
													example={example}
													onChange={(update) => updateQuizQuestionExample(field, update)}
												/>
											</section>;
										})() : <p className={quizStyles.emptyQuiz}>No questions yet. Use the + button to add one.</p>}
									</div>
									<div className={quizStyles.adminQuizSide}>
										<nav className={quizStyles.adminQuizQuestionPicker} aria-label="Quiz editor navigation">
											<button type="button" title="Edit quiz options" aria-pressed={quizEditorView === "options"} onClick={() => setQuizEditorView("options")}>Options</button>
											{selected.quiz?.questions.map((_, index) => (
												<button
													type="button"
													key={index}
													title={`Edit and preview question ${index + 1}`}
													aria-label={`Question ${index + 1}`}
													aria-pressed={quizEditorView === "question" && activeQuizPreviewQuestionIndex === index}
													onClick={() => { setQuizPreviewQuestionIndex(index); setQuizEditorView("question"); }}
												>{index + 1}</button>
											))}
											<button className={quizStyles.addQuizQuestionButton} type="button" title="Add question" aria-label="Add question" onClick={addQuizQuestion}>+</button>
										</nav>
										<LevelOptionsForm
											level={selected}
											onChange={(next) => updateSelected(() => next)}
											quizOnly
											quizEditorView={quizEditorView}
											activeQuizQuestionIndex={activeQuizPreviewQuestionIndex}
										/>
										{quizEditorView === "options" && gameOptions}
										{quizEditorView === "question" && activeQuizQuestion && (
											<div className={quizStyles.adminQuizPreview}>
												<h3 className={quizStyles.adminQuizPreviewHeading}>Preview</h3>
												<QuizLevel
													level={{ ...selected, objectiveHtml: "", tutorialHtml: "" }}
													locale={locale}
													onSelectLevel={() => {}}
													tourEnabled={false}
													adminPreview
													questionPreviewOnly
													previewQuestionIndex={activeQuizPreviewQuestionIndex}
												/>
											</div>
										)}
									</div>
								</div>
							</div>
						)}
						{tab === "options" && gameOptions}
		</>
	) : null;

	const saveButton = (
		<button
			type="button"
			className={styles.saveButton}
			onClick={save}
			disabled={!isReady || !selected || isSaving}
		>
			<svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="none">
				<path d="M2.25 1.75h9.1l2.9 2.9v9.6H2.25z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
				<path d="M5 1.9v4h5.7v-4M4.5 14v-5h7v5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
			</svg>
			{isSaving ? "Saving…" : "Save"}
		</button>
	);
	const adminHeaderActions = (
		<div className={`${styles.showcaseHeaderActions} ${styles.adminHeaderActions}`} role="toolbar" aria-label="Level administration">
			{saveButton}
			{isCurrentLevelDirty && <span className={styles.unsavedIndicator} role="img" aria-label="Unsaved changes" title="Unsaved changes" />}
			<button type="button" className={styles.secondaryButton} onClick={openCreateLevel} disabled={!isReady}>
				＋ Create
			</button>
			{selected && <a className={styles.secondaryButton} href={gameLevelPath(locale, selected)} target="_blank" rel="noreferrer">Preview</a>}
			{selected && !isQuiz && !isBuilder && (
				<button
					type="button"
					className={`${styles.secondaryButton} ${styles.embedButton}`}
					onClick={() => {
						setBrowserOrigin(window.location.origin);
						setEmbedCopied(false);
						setEmbedDimensions(null);
						setEmbedOpen(true);
					}}
				>
					<svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="none"><path d="m5.5 3.5-4 4.5 4 4.5m5-9 4 4.5-4 4.5M9 2 7 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
					Embed
				</button>
			)}
		</div>
	);
	const adminToolbar = !isQuiz && (
		<div className={`${styles.previewToolbar} ${styles.adminActionToolbar}`} role="toolbar" aria-label="Level administration">
			<div className={`${styles.previewControls} ${styles.headerVersionSwitch}`} role="group" aria-label="Choose version to preview and edit">
				<button type="button" aria-pressed={version === "initial"} className={version === "initial" ? styles.previewModeActive : ""} onClick={() => selectVersion("initial")} disabled={!selected}>
					Initial
				</button>
				<button type="button" aria-pressed={version === "solution"} className={version === "solution" ? styles.solutionModeActive : ""} onClick={() => selectVersion("solution")} disabled={!selected}>
					Solution
				</button>
			</div>
		</div>
	);
	const adminEditorContent = selected ? (
		<section className={styles.adminEditor}>
			{cssPinned && (tab === "html" || tab === "css") ? (
				<Group orientation="horizontal" className={styles.pinnedSplit} onLayoutChanged={pinSplit.onLayoutChanged}>
					<Panel id="pinned-html" defaultSize={`${pinSplit.defaultLayout?.["pinned-html"] ?? 50}%`} minSize="15%" className={styles.pinnedPanel}>
						{renderSourceEditor("html")}
					</Panel>
					<Separator className={styles.pinnedSplitHandle} aria-label="Resize HTML and CSS editors" />
					<Panel id="pinned-css" defaultSize={`${pinSplit.defaultLayout?.["pinned-css"] ?? 50}%`} minSize="15%" className={styles.pinnedPanel}>
						{renderSourceEditor("css")}
					</Panel>
				</Group>
			) : tabContent}
		</section>
	) : (
		<section className={styles.noSelectedLevel}>
			{isReady ? "Select or create a level." : "Loading level definitions…"}
		</section>
	);

	return (
		<main className={`${styles.adminPage} ${isQuiz ? styles.quizAdminPage : ""} ${selected && !isQuiz && version === "solution" ? styles.adminSolution : ""}`}>
			<CampaignProgressBar levels={levels} locale={locale} selectedId={selectedId} onSelectLevel={selectAdminLevel} adminWorlds={worldDefinitions} onReorderLevel={reorderLevel} adminActions={adminHeaderActions} />
			{adminToolbar}
			{endpointWarnings.length > 0 && (
				<div className={styles.endpointWarning} role="alert">
					<div>
						{endpointWarnings.map(({ label, missing }) => (
							<p key={label}>
								<strong>{label}: Missing {missing.map(({ name }) => name).join(" and ")}.</strong>{" "}
								Add {missing.map(({ id }, index) => (
									<span key={id}>
										{index > 0 && " and "}a ground block with <code>id="{id}"</code>
									</span>
								))}.
							</p>
						))}
					</div>
				</div>
			)}

			{isQuiz ? (
				<>
					<div className={styles.adminLayout}>
						<section className={styles.adminEditor}>{tabContent}</section>
					</div>
				</>
			) : isBuilder && selected && previewLevel ? (
				<>
					<BuilderWorkspace level={previewLevel} locale={locale} source={debouncedPlaybackSource ?? selected[version]} activeViewport={builderViewport} onViewportChange={setBuilderViewport} admin className={styles.builderAdminWorkspace} editor={
							<div className={styles.builderAdminEditor}>
								<div className={styles.previewToolbar} role="toolbar" aria-label="Editor sections">
									<div className={styles.toolbarTabs} role="group" aria-label="Code editor sections">
										<CodeTabsNav style={{ flex: "none", width: 350 }}>{budgetTabs}</CodeTabsNav>
										{codeEditorTabs.filter(([value]) => value !== "html" && value !== "css").map(renderAdminTab)}
									</div>
									<div className={styles.toolbarTabs} role="group" aria-label="Presentation and options sections">
										{presentationTabs.map(renderAdminTab)}
										{renderAdminTab(["options", "Options"])}
									</div>
								</div>
								<div className={styles.adminLayout}>{adminEditorContent}</div>
							</div>
					} />
				</>
			) : (
			<Group
				key={mainSplit.defaultLayout ? "restored" : "default"}
				orientation="vertical"
				className={styles.splitGroup}
				onLayoutChanged={mainSplit.onLayoutChanged}
			>
			<Panel id="preview" defaultSize={`${mainSplit.defaultLayout?.preview ?? 52}%`} minSize="15%" className={styles.splitPanel}>
			<section className={styles.levelShowcase} aria-label="Level preview">
				<Group
					key={previewSplit.defaultLayout ? "restored" : "default"}
					orientation="horizontal"
					className={styles.previewSplitGroup}
					onLayoutChanged={previewSplit.onLayoutChanged}
				>
					<Panel id="world" minSize="35%" className={styles.splitPanel}>
				<div
					ref={previewFrameRef}
					className={`${styles.levelPreviewFrame} ${styles.adminWorldPreviewFrame} ${previewMode === "hidden" ? styles.levelPreviewHidden : styles.playableLevelPreview}`}
				>
					{previewMode === "hidden" ? (
						<div className={styles.previewHiddenMessage}>Preview hidden</div>
					) : selected && previewLevel && gameObjectsConfig ? (
						<div ref={previewScaleRef} className={styles.previewScale}>
						<CampaignGame
							key={`${selectedId}-${editVersion}`}
							levels={[previewLevel]}
							gameObjectsConfig={gameObjectsConfig}
							selectedId={selectedId}
							onSelectLevel={() => {}}
							playbackOnly
							playbackSource={debouncedPlaybackSource ?? selected[editVersion]}
							playbackSolution={editVersion === "solution"}
							showBackground={showBackground}
							onShowBackgroundChange={setShowBackground}
							highlightTiles={highlightTiles}
							onHighlightTilesChange={setHighlightTiles}
							autoAnnotate={autoAnnotate}
							onAutoAnnotateChange={setAutoAnnotate}
							highlightSolidBorders={highlightSolidBorders}
							adminHighlightSelector={codeHighlight?.selector}
							adminHighlightIndexes={codeHighlight?.indexes}
							onHighlightSolidBordersChange={setHighlightSolidBorders}
							adminPreview
							adminPlayLabel="Play"
							adminControlsTarget={previewRunControlsTarget}
							adminSelectionIndex={inspected?.index ?? null}
							onAdminSelect={handleAdminSelect}
							onAdminReorder={handleAdminReorder}
						/>
						</div>
					) : (
						<div className={styles.previewHiddenMessage}>
							Loading world preview…
						</div>
					)}
				</div>
					</Panel>
					{inspected && previewMode !== "hidden" && (
						<Separator
							className={styles.inspectorSplitHandle}
							aria-label="Resize tile inspector"
						/>
					)}
					{inspected && previewMode !== "hidden" && (
						<Panel id="tile-inspector" defaultSize={previewSplit.defaultLayout?.["tile-inspector"] ? `${previewSplit.defaultLayout["tile-inspector"]}%` : 300} minSize={150}>
					<section className={styles.tileInspector} aria-label="Tile inspector" tabIndex={0}>
						<div className={styles.inspectorHeading}>
							<div>
								<span>SELECTED {inspected.tagName.toUpperCase()}</span>
								<strong>
									{inspected.id
										? `#${inspected.id}`
										: `Item ${inspected.index + 1}`}
								</strong>
								<small>Editing {editVersion} HTML</small>
							</div>
							<button
								type="button"
								className={styles.inspectorClose}
								aria-label="Close tile inspector"
								onClick={() => setInspected(null)}
							>
								×
							</button>
						</div>
						<div className={styles.inspectorActions}>
							<button
								type="button"
								className={`${styles.presetButton} ${styles.tileIconButton}`}
								aria-label="Insert tile"
								title="Insert tile"
								onClick={insertTileAfterInspected}
							>
								<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
									<path d="M8 3v10M3 8h10" />
								</svg>
							</button>
							<button
								type="button"
								className={`${styles.deleteTileButton} ${styles.tileIconButton}`}
								aria-label="Delete tile"
								title="Delete tile"
								onClick={deleteInspectedTile}
							>
								<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
									<path d="M2.5 4.5h11m-7.5 0v-2h4v2m-6 0 .75 9h6.5l.75-9M6.5 7v4m3-4v4" />
								</svg>
							</button>
							<button type="button" className={styles.presetButton} onClick={openPresetPicker}>
								Choose preset
							</button>
						</div>
						<div className={styles.inspectorFields}>
							<label>
								Class
								<input
									aria-label="Tile classes"
									value={inspected.className}
									onChange={(event) =>
										mutateInspected((element) => {
											element.className = event.target.value;
										})
									}
								/>
							</label>
							<label>
								ID
								<input
									aria-label="Tile id"
									value={inspected.id}
									onChange={(event) =>
										mutateInspected((element) => {
											if (event.target.value) element.id = event.target.value;
											else element.removeAttribute("id");
										})
									}
								/>
							</label>
							<label>
								Size
								<select
									aria-label="Tile size"
									value={inspected.size || "m"}
									onChange={(event) => setInspectedSize(event.target.value)}
								>
									{TILE_SIZES.map((size) => (
										<option key={size} value={size}>
											{size.toUpperCase()}
											{size === "m" ? " · 50px default" : ""}
										</option>
									))}
								</select>
							</label>
							{inspected.src && (
								<label>
									Image source
									<input
										aria-label="Tile image source"
										value={inspected.src}
										onChange={(event) =>
											setInspectedImageSource(event.target.value)
										}
										placeholder="/path/to/image.png"
									/>
								</label>
							)}
							<label>
								Text
								<input
									aria-label="Tile text"
									value={inspected.text}
									onChange={(event) => setInspectedText(event.target.value)}
									placeholder="Text centered inside the tile"
								/>
							</label>
							<label>
								Inline styles
								<textarea
									aria-label="Tile inline styles"
									value={inspected.style}
									onChange={(event) =>
										mutateInspected((element) => {
											if (event.target.value)
												element.setAttribute("style", event.target.value);
											else element.removeAttribute("style");
										})
									}
									placeholder="border-style: dotted;"
								/>
							</label>
						</div>
						<div className={styles.inspectorComputed}>
							<h3>Computed styles</h3>
							<ComputedCssRule
								selector={inspectedSelector(inspected.tagName, inspected.id, inspected.className)}
								declarations={inspected.computed}
							/>
						</div>
						<details className={styles.inspectorMarkup}>
							<summary>Outer HTML</summary>
							<pre>{inspected.outerHTML}</pre>
						</details>
					</section>
						</Panel>
					)}
				</Group>
				<div className={styles.previewToolbar} role="toolbar" aria-label="Level actions">
					<div
						ref={setPreviewRunControlsTarget}
						className={styles.previewRunControls}
						role="group"
						aria-label="Level playback"
					>
						<button
							type="button"
							className={styles.hideGameButton}
							aria-pressed={previewMode === "hidden"}
							onClick={() => setPreviewMode(previewMode === "hidden" ? version : "hidden")}
							disabled={!selected}
						>
							{previewMode === "hidden" ? "Show Game" : "Hide Game"}
						</button>
					</div>
					{selected && (
						<>
							<div
								className={styles.toolbarTabs}
								role="group"
								aria-label="Code editor sections"
							>
								<CodeTabsNav style={{ flex: "none", width: 350 }}>
									{budgetTabs}
								</CodeTabsNav>
								{codeEditorTabs.filter(([value]) => value !== "html" && value !== "css").map(renderAdminTab)}
							</div>
							<div
								className={styles.toolbarTabs}
								role="group"
								aria-label="Presentation and options sections"
							>
								{presentationTabs.map(renderAdminTab)}
								{renderAdminTab(["options", "Options"])}
							</div>
						</>
					)}
				</div>
			</section>
			</Panel>
			<Separator className={styles.splitHandle} />
			<Panel id="editors" minSize="20%" className={styles.splitPanel}>
			<div className={styles.adminLayout}>
				{adminEditorContent}
			</div>
			</Panel>
			</Group>
			)}
			<div className={styles.adminStatus} data-error={adminStatusIsError} role={adminStatusIsError ? "alert" : "status"}>
				{adminStatusMessage}
			</div>
			{createLevelOpen && (
				<div
					className={styles.createLevelBackdrop}
					role="presentation"
					onMouseDown={(event) => {
						if (event.target === event.currentTarget && !creatingLevel)
							setCreateLevelOpen(false);
					}}
				>
					<form
						className={styles.createLevelModal}
						onSubmit={submitCreateLevel}
						role="dialog"
						aria-modal="true"
						aria-labelledby="create-level-title"
					>
						<header>
							<div>
								<span>NEW CHALLENGE</span>
								<h2 id="create-level-title">Create Level</h2>
								<p>
									Choose where it belongs and add the details shown in the level
									selector.
								</p>
							</div>
							<button
								type="button"
								aria-label="Close create level dialog"
								onClick={() => setCreateLevelOpen(false)}
								disabled={creatingLevel}
							>
								×
							</button>
						</header>
						<div className={styles.createLevelFields}>
							<label>
								World
								<select
									value={createWorldId}
									onChange={(event) => {
										setCreateWorldId(event.target.value);
										setCreateLevelId(
											suggestLevelId(levels, event.target.value),
										);
									}}
								>
									{availableWorlds.map((entry) => (
										<option key={entry.id} value={entry.id}>
											{entry.name} ({entry.id})
										</option>
									))}
								</select>
							</label>
							<label>
								Level ID <small>XX-YY-ID format</small>
								<input
									value={createLevelId}
									onChange={(event) =>
										setCreateLevelId(
											event.target.value
												.toLowerCase()
												.replace(/[^a-z0-9-]/g, ""),
										)
									}
									required
								/>
							</label>
							<label>
								Name
								<input
									value={createLevelName}
									onChange={(event) => setCreateLevelName(event.target.value)}
									maxLength={100}
									required
									autoFocus
								/>
							</label>
							<label>
								Level type
								<select value={createLevelKind} onChange={(event) => {
									const kind = event.target.value;
									if (kind === "runner" || kind === "quiz" || kind === "builder") setCreateLevelKind(kind);
								}}>
									<option value="runner">Runner</option>
									<option value="quiz">Quiz</option>
									<option value="builder">Builder</option>
								</select>
							</label>
							<label>
								Short description
								<textarea
									value={createLevelDescription}
									onChange={(event) =>
										setCreateLevelDescription(event.target.value)
									}
									maxLength={240}
									rows={3}
									required
								/>
							</label>
							{createLevelError && (
								<p className={styles.createLevelError} role="alert">
									{createLevelError}
								</p>
							)}
						</div>
						<footer>
							<button
								type="button"
								className={styles.createLevelCancel}
								onClick={() => setCreateLevelOpen(false)}
								disabled={creatingLevel}
							>
								Cancel
							</button>
							<button
								type="submit"
								className={styles.createLevelSubmit}
								disabled={creatingLevel}
							>
								{creatingLevel ? "Saving…" : "Create and Open"}
							</button>
						</footer>
					</form>
				</div>
			)}
			{embedOpen && selected && (
				<div
					className={styles.embedBackdrop}
					role="presentation"
					onMouseDown={(event) => {
						if (event.target === event.currentTarget) setEmbedOpen(false);
					}}
				>
					<section
						className={styles.embedModal}
						role="dialog"
						aria-modal="true"
						aria-labelledby="embed-title"
					>
						<header>
							<div>
								<span>SHARE THIS LEVEL</span>
								<h2 id="embed-title">Embed world run</h2>
								<p>
									Choose which version to run and tune playback for your slides.
								</p>
							</div>
							<button
								type="button"
								aria-label="Close embed options"
								onClick={() => setEmbedOpen(false)}
							>
								×
							</button>
						</header>
						<div className={styles.embedOptions}>
							<fieldset>
								<legend>Level version</legend>
								{(["initial", "solution"] as const).map((choice) => (
									<button
										type="button"
										key={choice}
										aria-pressed={embedVersion === choice}
										className={
											embedVersion === choice ? styles.embedChoiceActive : ""
										}
										onClick={() => {
											setEmbedVersion(choice);
											setEmbedCopied(false);
											setEmbedDimensions(null);
										}}
									>
										{choice === "initial" ? "Initial" : "Solution"}
									</button>
								))}
							</fieldset>
							<label>
								Playback speed
								<span>
									<input
										type="number"
										min="0.1"
										max="5"
										step="0.1"
										value={embedSpeed}
										onChange={(event) => {
											setEmbedSpeed(
												Math.min(
													5,
													Math.max(0.1, Number(event.target.value) || 0.1),
												),
											);
											setEmbedCopied(false);
										}}
									/>
									×
								</span>
							</label>
							<label>
								Delay between runs
								<span>
									<input
										type="number"
										min="0"
										max="60000"
										step="250"
										value={embedDelay}
										onChange={(event) => {
											setEmbedDelay(
												Math.min(
													60000,
													Math.max(0, Number(event.target.value) || 0),
												),
											);
											setEmbedCopied(false);
										}}
									/>
									ms
								</span>
							</label>
						</div>
						<label className={styles.embedUrlField}>
							Embed code
							<textarea
								readOnly
								value={
									embedCode || "Measuring level dimensions from the preview…"
								}
								onFocus={(event) => event.currentTarget.select()}
							/>
						</label>
						<div className={styles.embedPreview}>
							<span>PREVIEW</span>
							<iframe
								key={embedUrl}
								src={embedUrl}
								title={`${levelTitleLabel(selected)} embed preview`}
								style={{ height: RUNNER_WORLD_HEIGHT }}
								loading="eager"
								onLoad={(event) => {
									const previewFrame = event.currentTarget;
									let attempts = 0;
									const measure = () => {
										try {
											const levelFrame =
												previewFrame.contentDocument?.querySelector<HTMLIFrameElement>(
													'iframe[title$="rendered level"]',
												);
											const levelRoot =
												levelFrame?.contentDocument?.querySelector<HTMLElement>(
													"main.level",
												);
											const width =
												levelRoot?.getBoundingClientRect().width ?? 0;
											if (width > 0) {
												setEmbedDimensions({
													width: Math.ceil(width),
													height: RUNNER_WORLD_HEIGHT,
												});
												return;
											}
										} catch {
											// The preview can still be starting up; retry after its level frame loads.
										}
										attempts += 1;
										if (attempts < 40 && previewFrame.isConnected)
											window.setTimeout(measure, 100);
									};
									measure();
								}}
							/>
						</div>
						<footer>
							<small>
								{embedCopied
									? "Iframe code copied to clipboard."
									: "Copy the iframe code into your slides."}
							</small>
							<button
								type="button"
								className={styles.embedCopyButton}
								disabled={!embedCode}
								onClick={async () => {
									try {
										await navigator.clipboard.writeText(embedCode);
									} catch {
										const temporary = document.createElement("textarea");
										temporary.value = embedCode;
										temporary.style.position = "fixed";
										temporary.style.opacity = "0";
										document.body.appendChild(temporary);
										temporary.select();
										document.execCommand("copy");
										temporary.remove();
									}
									setEmbedCopied(true);
								}}
							>
								{embedCopied ? "Copied" : "Copy Embed Code"}
							</button>
						</footer>
					</section>
				</div>
			)}
			{presetPickerOpen && (
				<div
					className={styles.presetBackdrop}
					role="presentation"
					onMouseDown={(event) => {
						if (event.target === event.currentTarget)
							setPresetPickerOpen(false);
					}}
				>
					<section
						className={styles.presetModal}
						role="dialog"
						aria-modal="true"
						aria-labelledby="preset-title"
					>
						<header>
							<div>
								<span>TILE BEHAVIOR</span>
								<h2 id="preset-title">Choose a preset</h2>
								<p>Search presets and preview the tile before inserting it.</p>
							</div>
							<button
								type="button"
								aria-label="Close presets"
								onClick={() => setPresetPickerOpen(false)}
							>
								×
							</button>
						</header>
						<label className={styles.presetSearch}>
							<span>Search tiles</span>
							<input
								aria-label="Search tile presets"
								type="search"
								value={presetSearch}
								onChange={(event) => setPresetSearch(event.target.value)}
								placeholder="Name or behavior"
								autoFocus
							/>
						</label>
						<div className={styles.presetPickerBody}>
							<section
								className={styles.presetPreview}
								aria-label="Selected tile preview"
							>
								{activePreviewPreset ? (
									<>
										<span className={styles.presetPreviewEyebrow}>
											PREVIEW · {activePreviewPreset.name}
										</span>
										<PresetVisual preset={activePreviewPreset.id} />
										<strong>{activePreviewPreset.name}</strong>
										<p>{activePreviewPreset.description}</p>
										<small>Click a tile on the right to insert it.</small>
									</>
								) : (
									<p className={styles.presetEmpty}>
										No presets match “{presetSearch}”.
									</p>
								)}
							</section>
							<div className={styles.presetGrid}>
								{filteredPresets.map((preset) => (
									<button
										type="button"
										key={preset.id}
										aria-pressed={activePreviewPreset?.id === preset.id}
										onPointerEnter={() => setPreviewPreset(preset.id)}
										onFocus={() => setPreviewPreset(preset.id)}
										onClick={() => applyPreset(preset.id)}
									>
										<PresetVisual preset={preset.id} compact />
										<span>{preset.name}</span>
										<small>{preset.description}</small>
									</button>
								))}
								{!filteredPresets.length && (
									<p className={styles.presetEmpty}>
										No matching tiles. Try a different search.
									</p>
								)}
							</div>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}

function PresetVisual({
	preset,
	compact = false,
}: {
	preset: TilePreset;
	compact?: boolean;
}) {
	const asset = "/game/worlds/01-medieval-playground/assets";
	const isArtwork =
		preset === "start" ||
		preset === "finish" ||
		preset === "gem" ||
		preset === "heart" ||
		preset === "enemy";
	const isBlock = [
		"jump",
		"turn",
		"stop",
		"slow",
		"speed",
		"ground",
		"block",
	].includes(preset);
	const variant =
		preset === "jump" || preset === "turn"
			? styles.previewBrown
			: preset === "stop"
				? styles.previewRed
				: preset === "slow"
					? styles.previewDotted
					: preset === "speed"
						? styles.previewDashed
						: preset === "spacer"
							? styles.previewSpacerOnly
							: styles.previewSolid;
	return (
		<div
			className={`${styles.presetVisual} ${compact ? styles.presetVisualCompact : ""} ${variant}`}
			aria-hidden="true"
		>
			{preset === "spikes" ? (
				<span className={styles.previewSpike} />
			) : preset === "spacer" ? (
				<span className={styles.previewSpacerBar} />
			) : (
				<>
					{isArtwork && (
						<span className={styles.previewArtwork}>
							{preset === "start" || preset === "finish" ? (
								<img
									src={`${asset}/${preset === "start" ? "start.png" : "portal-shimmer.gif"}`}
									alt=""
								/>
							) : preset === "gem" ? (
								<img src={`${asset}/gem.png`} alt="" />
							) : (
								<span
									className={
										preset === "heart"
											? styles.previewHeart
											: styles.previewEnemy
									}
								>
									{preset === "heart" ? "♥" : "☠"}
								</span>
							)}
						</span>
					)}
					{isBlock && <span className={`${styles.previewBlock} ${variant}`} />}
					{isArtwork && (
						<span
							className={`${styles.previewGround} ${preset === "start" || preset === "finish" ? styles.previewGroundWide : ""}`}
						/>
					)}
				</>
			)}
		</div>
	);
}

function LevelOptionsForm({
	level,
	onChange,
	quizOnly = false,
	quizEditorView = "options",
	activeQuizQuestionIndex = 0,
	onDelete,
}: {
	level: EditableLevel;
	onChange: (level: EditableLevel) => void;
	quizOnly?: boolean;
	quizEditorView?: "options" | "question";
	activeQuizQuestionIndex?: number;
	onDelete?: () => void;
}) {
	// Blank lines are kept while typing so Enter works; saving drops them.
	const lineArray = (value: string) => value.split("\n");
	const updateOption = (name: keyof CampaignLevel["options"], value: number) =>
		onChange({ ...level, options: { ...level.options, [name]: value } });
	const updateScoring = (name: keyof CampaignLevel["scoring"], value: number) =>
		onChange({ ...level, scoring: { ...level.scoring, [name]: value } });
	const builder = level.builder ?? {
		instructions:
			"Recreate the responsive blueprint using HTML and CSS within the budgets.",
		viewports: [
			{ width: 390, height: 844 },
			{ width: 768, height: 1024 },
			{ width: 1280, height: 800 },
		],
		references: [],
	};
	const quiz = level.quiz ?? {
		instructions: "Choose the best answer for each question.",
		questions: [],
	};
	const updateBuilder = (update: Partial<NonNullable<CampaignLevel["builder"]>>) =>
		onChange({ ...level, builder: { ...builder, ...update } });
	const updateQuiz = (update: Partial<NonNullable<CampaignLevel["quiz"]>>) =>
		onChange({ ...level, quiz: { ...quiz, ...update } });
	const updateQuestion = (index: number, question: typeof quiz.questions[number]) =>
		updateQuiz({ questions: quiz.questions.map((item, position) => position === index ? question : item) });
	const activeQuestionIndex = Math.min(activeQuizQuestionIndex, Math.max(quiz.questions.length - 1, 0));
	const activeQuestion = quiz.questions[activeQuestionIndex];
	return (
		<div className={styles.levelOptionsForm}>
			{!quizOnly && <section
				className={`${styles.optionGroup} ${styles.levelMetaFields}`}
				aria-label="General"
			>
				<h3>General</h3>
				<label>
					Level ID
					<input
						value={level.levelId}
						onChange={(event) =>
							onChange({
								...level,
								levelId: event.target.value
									.toLowerCase()
									.replace(/[^a-z0-9-]+/g, "-"),
							})
						}
					/>
				</label>
				<label>
					Level name
					<input
						value={level.title}
						onChange={(event) =>
							onChange({ ...level, title: event.target.value })
						}
					/>
				</label>
				<label className={styles.fullField}>
					Short description
					<input
						value={level.shortDescription}
						onChange={(event) =>
							onChange({ ...level, shortDescription: event.target.value })
						}
					/>
				</label>
				<label className={styles.fullField}>
					Learning objectives
					<textarea
						value={level.learningObjectives.join("\n")}
						onChange={(event) =>
							onChange({ ...level, learningObjectives: event.target.value.split("\n") })
						}
						placeholder="One measurable learning objective per line"
						rows={3}
					/>
				</label>
				<label>
					Level type
					<select
						value={level.kind ?? "runner"}
						onChange={(event) =>
							onChange({
								...level,
								kind: event.target.value as "runner" | "quiz" | "builder",
								...(event.target.value === "builder" && !level.builder
									? { builder }
									: {}),
								...(event.target.value === "quiz" && !level.quiz
									? { quiz }
									: {}),
							})
						}
					>
						<option value="runner">Runner</option>
						<option value="quiz">Quiz · Knowledge check</option>
						<option value="builder">Builder · Blueprint recreation</option>
					</select>
				</label>
			</section>}
			{quizOnly && (
				<section
					className={styles.quizAdminSettings}
					aria-label={quizEditorView === "options" ? "Quiz options" : "Question editor"}
				>
					{quizEditorView === "options" ? (
						<>
							<div className={styles.builderAdminHeading}>
								<div>
									<h3>Quiz options</h3>
									<p>Set instructions and styles for the quiz.</p>
								</div>
							</div>
							<label className={styles.builderInstructions}>
								Instructions
								<textarea
									value={quiz.instructions}
									onChange={(event) => updateQuiz({ instructions: event.target.value })}
								/>
							</label>
							<label className={styles.builderInstructions}>
								Quiz stylesheet
								<textarea
									rows={6}
									value={quiz.css ?? ""}
									onChange={(event) => updateQuiz({ css: event.target.value })}
									placeholder={".quiz-option:hover { border-color: cyan; }"}
								/>
								<small>Scoped to the questions. Use .quiz-question, .quiz-prompt, .quiz-option, [data-question] or [data-option]. Numbers start at 1.</small>
							</label>
						</>
					) : activeQuestion ? (
						<div className={styles.quizAdminQuestion}>
							<div className={styles.builderAdminHeading}>
								<div>
									<h4>Question {activeQuestionIndex + 1}</h4>
									<p>Edit the prompt, answers, and explanation.</p>
								</div>
								<button
									type="button"
									className={styles.deleteQuizQuestionButton}
									aria-label={`Delete question ${activeQuestionIndex + 1}`}
									title={`Delete question ${activeQuestionIndex + 1}`}
									onClick={() => {
										if (window.confirm(`Delete question ${activeQuestionIndex + 1}? Save the level to make this change permanent.`)) {
											updateQuiz({ questions: quiz.questions.filter((_, index) => index !== activeQuestionIndex) });
										}
									}}
								>
									<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
										<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
									</svg>
								</button>
							</div>
							<div className={styles.quizAdminField}>
								<span>Question</span>
								<QuizTextField
									label="Question"
									value={activeQuestion.prompt}
									onChange={(value) => updateQuestion(activeQuestionIndex, { ...activeQuestion, prompt: value })}
								/>
							</div>
							{activeQuestion.choices.map((choice, choiceIndex) => {
								const correct = correctQuizChoices(activeQuestion);
								return <div key={choiceIndex} className={styles.quizAdminOption}>
									<input
										type="checkbox"
										aria-label={`Mark option ${choiceIndex + 1} of question ${activeQuestionIndex + 1} correct`}
										title="Mark as correct answer"
										checked={correct.includes(choiceIndex)}
										onChange={(event) => updateQuestion(activeQuestionIndex, {
											...activeQuestion,
											answers: event.target.checked ? [...correct, choiceIndex] : correct.filter((position) => position !== choiceIndex),
										})}
									/>
									<div className={styles.quizAdminOptionHeader}>
										<span>Option {choiceIndex + 1}</span>
										<button type="button" className={styles.deleteQuizOptionButton} disabled={activeQuestion.choices.length === 1}
											onClick={() => updateQuestion(activeQuestionIndex, removeQuizChoice(activeQuestion, choiceIndex))}
											aria-label={`Remove option ${choiceIndex + 1} from question ${activeQuestionIndex + 1}`}
											title={`Remove option ${choiceIndex + 1}`}
										>
											<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
												<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
											</svg>
										</button>
									</div>
									<QuizTextField
										label={`Option ${choiceIndex + 1}`}
										value={choice}
										onChange={(value) => updateQuestion(activeQuestionIndex, {
											...activeQuestion,
											choices: activeQuestion.choices.map((item, position) => position === choiceIndex ? value : item),
										})}
									/>
								</div>;
							})}
							<button type="button" className={styles.secondaryButton}
								onClick={() => updateQuestion(activeQuestionIndex, { ...activeQuestion, choices: [...activeQuestion.choices, ""] })}
							>＋ Add option</button>
							<div className={styles.quizAdminField}>
								<span>Explanation</span>
								<QuizTextField
									label="Explanation"
									value={activeQuestion.explanation}
									onChange={(value) => updateQuestion(activeQuestionIndex, { ...activeQuestion, explanation: value })}
								/>
							</div>
						</div>
					) : (
						<p className={styles.builderInstructions}>No questions yet. Use the + button above to add one.</p>
					)}
				</section>
			)}
			{!quizOnly && level.kind === "builder" && (
				<section
					className={styles.builderAdminSettings}
					aria-label="Builder blueprint settings"
				>
					<div className={styles.builderAdminHeading}>
						<div>
							<h3>Builder blueprint</h3>
							<p>
								Saving captures the expected design HTML and CSS at each viewport size.
							</p>
						</div>
					</div>
					<label className={styles.builderInstructions}>
						Player instructions
						<textarea
							value={builder.instructions}
							onChange={(event) =>
								updateBuilder({ instructions: event.target.value })
							}
						/>
					</label>
					<div className={styles.builderViewportList}>
						{builder.viewports.map((viewport, index) => (
							<div
								className={styles.builderViewportRow}
								key={`${index}-${viewport.width}x${viewport.height}`}
							>
								<strong>Viewport {index + 1}</strong>
								<label>
									Width
									<input
										type="number"
										min={200}
										max={2400}
										value={viewport.width}
										onChange={(event) =>
											updateBuilder({
												viewports: builder.viewports.map((item, itemIndex) =>
													itemIndex === index
														? {
																...item,
																width: Math.min(
																	2400,
																	Math.max(200, Number(event.target.value)),
																),
															}
														: item,
												),
											})
										}
									/>
								</label>
								<label>
									Height
									<input
										type="number"
										min={200}
										max={1600}
										value={viewport.height}
										onChange={(event) =>
											updateBuilder({
												viewports: builder.viewports.map((item, itemIndex) =>
													itemIndex === index
														? {
																...item,
																height: Math.min(
																	1600,
																	Math.max(200, Number(event.target.value)),
																),
															}
														: item,
												),
											})
										}
									/>
								</label>
								<button
									type="button"
									aria-label={`Remove viewport ${index + 1}`}
									onClick={() =>
										updateBuilder({
											viewports: builder.viewports.filter(
												(_, itemIndex) => itemIndex !== index,
											),
										})
									}
								>
									×
								</button>
							</div>
						))}
						<button
							type="button"
							className={styles.secondaryButton}
							onClick={() =>
								updateBuilder({
									viewports: [...builder.viewports, { width: 1280, height: 800 }],
								})
							}
							disabled={builder.viewports.length >= 8}
						>
							＋ Add viewport
						</button>
					</div>
					{!!builder.references.length && (
						<div className={styles.builderReferenceList}>
							{builder.references.map((reference, index) => (
								<figure key={`${reference.width}x${reference.height}-${index}`}>
									<img
										src={withBuilderAssetVersion(reference.image, level.contentVersion)}
										alt={`Solution reference at ${reference.width} by ${reference.height}`}
									/>
									<figcaption>
										{reference.width} × {reference.height}
									</figcaption>
								</figure>
							))}
						</div>
					)}
				</section>
			)}
			{!quizOnly && <>
			<section
				className={`${styles.optionGroup} ${styles.optionGrid}`}
				aria-label="Rewards"
			>
				<h3>Rewards</h3>
				<NumberField
					label="HTML budget"
					disabledReason={level.restrictions.readonlyHtml ? "HTML is read-only for learners and does not count toward the score." : undefined}
					value={level.scoring.htmlBudget ?? DEFAULT_HTML_BUDGET}
					onChange={(value) => updateScoring("htmlBudget", value)}
				/>
				<NumberField
					label="CSS budget"
					disabledReason={level.restrictions.readonlyCss ? "CSS is read-only for learners and does not count toward the score." : undefined}
					value={level.scoring.cssBudget ?? DEFAULT_CSS_BUDGET}
					onChange={(value) => updateScoring("cssBudget", value)}
				/>
				<NumberField
					label="Par time (seconds)"
					value={level.scoring.parSeconds}
					onChange={(value) => updateScoring("parSeconds", value)}
				/>
			</section>
			<section className={styles.optionGroup} aria-label="Restrictions">
				<h3>Restrictions</h3>
				<div className={styles.restrictionGrid}>
					<label className={styles.restrictionFlag}>
						<input
							type="checkbox"
							checked={level.restrictions.readonlyHtml === true}
							onChange={(event) =>
								onChange({
									...level,
									restrictions: {
										...level.restrictions,
										readonlyHtml: event.target.checked,
									},
								})
							}
						/>
						<span>
							<strong>Read-only HTML</strong>
							<small>Let learners view HTML without editing it.</small>
						</span>
					</label>
					<label className={styles.restrictionFlag}>
						<input
							type="checkbox"
							checked={level.restrictions.readonlyCss === true}
							onChange={(event) =>
								onChange({
									...level,
									restrictions: {
										...level.restrictions,
										readonlyCss: event.target.checked,
									},
								})
							}
						/>
						<span>
							<strong>Read-only CSS</strong>
							<small>Let learners view CSS without editing it.</small>
						</span>
					</label>
				</div>
				<div className={styles.restrictionGrid}>
					<label>
						Allowed CSS selectors
						<small>One exact selector per line. Leave empty to allow any selector. Each selector in a comma-separated list must be allowed.</small>
						<textarea value={(level.restrictions.allowedSelectors ?? []).join("\n")} onChange={(event) => onChange({ ...level, restrictions: { ...level.restrictions, allowedSelectors: lineArray(event.target.value) } })} />
					</label>
					<label>
						Allowed CSS properties or values
						<small>One property or property: value per line. A property permits any value; a declaration permits only that value. Leave empty to allow any property.</small>
						<textarea value={(level.restrictions.allowedProperties ?? []).join("\n")} onChange={(event) => onChange({ ...level, restrictions: { ...level.restrictions, allowedProperties: lineArray(event.target.value) } })} />
					</label>
				</div>
				<p>Allowlists apply to the entire learner CSS, including starter rules. Prohibitions still take precedence. At-rules and CSS escapes are not allowed while either list is active; a selector allowlist also rejects nested rules.</p>
				<div className={styles.restrictionGrid}>
					<label>
						Forbidden CSS selectors{" "}
						<small>
							One selector rule per line, such as .block, class, or a quoted exact selector. Rules are tested against each selector in the learner’s CSS.
						</small>
						<textarea
							value={level.restrictions.forbiddenSelectors.join("\n")}
							onChange={(event) =>
								onChange({
									...level,
									restrictions: {
										...level.restrictions,
										forbiddenSelectors: lineArray(event.target.value),
									},
								})
							}
						/>
					</label>
					<label>
						Forbidden CSS properties or values{" "}
						<small>
							One per line: a property name or a declaration such as background: red.
						</small>
						<textarea
							value={level.restrictions.forbiddenProperties.join("\n")}
							onChange={(event) =>
								onChange({
									...level,
									restrictions: {
										...level.restrictions,
										forbiddenProperties: lineArray(event.target.value),
									},
								})
							}
						/>
					</label>
				</div>
			</section>
			{(level.kind ?? "runner") === "runner" && (
				<section
					className={`${styles.optionGroup} ${styles.optionGrid}`}
					aria-label="Physics"
				>
					<h3>Physics</h3>
					<NumberField
						label="Run speed (px/s)"
						value={level.options.runSpeed}
						onChange={(value) => updateOption("runSpeed", value)}
					/>
					<NumberField
						label="Maximum lives"
						value={level.options.maxLives}
						onChange={(value) => updateOption("maxLives", value)}
					/>
					<NumberField
						label="Gravity (px/s²)"
						value={level.options.gravity}
						onChange={(value) => updateOption("gravity", value)}
					/>
					<p className={styles.startGroundHelp}>
						The runner spawns 75% of the way from the left edge of the{" "}
						<code>#start</code> ground block. No wrapper is required.
					</p>
				</section>
			)}
			</>}
			{onDelete && (
				<div className={styles.adminDangerZone}>
					<button type="button" className={styles.deleteLevelButton} onClick={onDelete}>
						Delete Level
					</button>
				</div>
			)}
		</div>
	);
}

function BudgetMeter({
	title,
	spent,
	budget,
	detail,
}: {
	title: string;
	spent: number;
	budget: number;
	detail: string;
}) {
	const percent =
		budget > 0 ? Math.min(100, (spent / budget) * 100) : spent > 0 ? 100 : 0;
	const overBudget = spent > budget;
	return (
		<section
			className={`${styles.budgetMeter} ${overBudget ? styles.budgetMeterOver : ""}`}
			aria-label={`${title} budget spent ${spent} of ${budget}`}
		>
			<div className={styles.budgetMeterHeader}>
				<strong>{title} budget</strong>
				<b>
					{spent} / {budget}
				</b>
			</div>
			<div className={styles.budgetMeterTrack}>
				<span style={{ width: `${percent}%` }} />
			</div>
			<small>{detail}</small>
			{overBudget && <em>Over budget by {spent - budget}</em>}
		</section>
	);
}

function NumberField({
	label,
	value,
	onChange,
	disabledReason,
}: {
	label: string;
	value: number;
	onChange: (value: number) => void;
	disabledReason?: string;
}) {
	return (
		<label title={disabledReason} tabIndex={disabledReason ? 0 : undefined} aria-description={disabledReason}>
			{label}
			<input
				type="number"
				min={0}
				value={value}
				disabled={Boolean(disabledReason)}
				onChange={(event) => onChange(Math.max(0, Number(event.target.value)))}
			/>
		</label>
	);
}

"use client";

import {
	type ChangeEvent,
	type CSSProperties,
	type KeyboardEvent,
	type ReactNode,
	type RefObject,
	type UIEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import styles from "./game-screen.module.css";
import {
	MarkdownAttributes,
	prepareMarkdownCodeAttributes,
} from "./markdown-attributes";

export interface PilotSlot {
	region: string;
	choices?: string[];
}

export interface PilotTrigger {
	id: string;
	computedStyle: { property: string; equals: string };
	behavior: { type: string; value?: number; duration?: string };
}

export interface GameScreenData {
	level: {
		levelId: string;
		devices: string[];
		allowedTriggers: string[];
		slots: PilotSlot[];
		simulation: { baselineSpeed: number; gems: string[]; exit: string };
		scoring: { lives: number; parSeconds: number; levelBudget: number };
	};
	locale: { title: string; objective: string };
	sourceHtml: string;
	sourceCss: string;
	intro: string;
	tutorial: string;
	triggerRegistry: { schemaVersion: number; triggers: PilotTrigger[] };
	assetBase: string;
}

type LeftTab = "tutorial" | "objective" | "inspector";
type RightTab = "html" | "css" | "options";
type WorldView = "world" | "source" | "split";
type RunState = "idle" | "running" | "complete" | "failed";

type InspectorValues = {
	tag: string;
	id: string;
	className: string;
	trigger: string;
	width: string;
	height: string;
	background: string;
	border: string;
	margin: string;
	padding: string;
};

const WORLD_WIDTH = 1600;
const ENGINE_CSS = `
  html, body { width: 1600px; height: 286px; margin: 0; overflow: hidden; background: transparent; }
  body { position: relative; color: #eef5ff; font: 14px ui-monospace, SFMono-Regular, Menlo, monospace; }
  .level { position: relative; width: 1600px; height: 286px; overflow: hidden; }
  .level > .composite, .level > .block { display: none; }
  #slow-platform { position: absolute; left: 565px; bottom: 40px; width: 152px; height: 40px; border: 2px solid #4d667f; box-shadow: 0 8px 0 #121b2c; }
  .platform { background-color: #99a6b0; }
  #gem-1 { position: absolute; left: 645px; bottom: 115px; width: 42px; height: 42px; background: url('/tiles/gem.png') center / contain no-repeat; image-rendering: pixelated; }
  #exit { position: absolute; right: 38px; bottom: -5px; width: 154px; height: 205px; }
`;

function normalizeCss(value: string) {
	return value.replace(/\s+/g, " ").trim().toLowerCase();
}

function countElements(markup: string) {
	if (typeof DOMParser === "undefined") return 0;
	const template = document.createElement("template");
	template.innerHTML = markup;
	return template.content.querySelectorAll("*").length;
}

function countCssUnits(css: string) {
	try {
		const sheet = new CSSStyleSheet();
		sheet.replaceSync(css);
		let total = 0;
		const visit = (rules: CSSRuleList) => {
			Array.from(rules).forEach((rule) => {
				if (rule.type === CSSRule.STYLE_RULE) {
					const styleRule = rule as CSSStyleRule;
					total += styleRule.selectorText.split(",").filter(Boolean).length;
					total += styleRule.style.length;
				} else {
					total += 1;
					if ("cssRules" in rule) visit((rule as CSSGroupingRule).cssRules);
				}
			});
		};
		visit(sheet.cssRules);
		return total;
	} catch {
		return null;
	}
}

function classifyToken(token: string, language: "html" | "css") {
	if (/^\s*$/.test(token)) return styles.tokenPlain;
	if (token.startsWith("/*") || token.startsWith("<!--"))
		return styles.tokenComment;
	if (/^\{\{/.test(token)) return styles.tokenSlot;
	if (language === "css") {
		if (/^[.#][\w-]+/.test(token)) return styles.tokenSelector;
		if (
			/^(background-color|border|height|width|margin|padding|color|display|position)$/.test(
				token,
			)
		)
			return styles.tokenProperty;
		if (/^(blue|red|solid|dashed|none|block|flex)$/.test(token))
			return styles.tokenValue;
		if (/^[{}:;]$/.test(token)) return styles.tokenPunctuation;
	} else {
		if (/^<\/?[a-z][\w-]*/i.test(token)) return styles.tokenSelector;
		if (/^(id|class|data-trigger|style)=/.test(token))
			return styles.tokenProperty;
		if (/^".*"$|^'.*'$/.test(token)) return styles.tokenValue;
		if (/^[<>/=]$/.test(token)) return styles.tokenPunctuation;
	}
	return styles.tokenPlain;
}

function highlightLine(line: string, language: "html" | "css") {
	const tokens = line.split(
		/(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\{\{[^}]+\}\}|#[\w-]+|\.[\w-]+|<\/?[a-z][\w-]*|\b(?:background-color|border|height|width|margin|padding|color|display|position|class|id|data-trigger)=?|[{}:;<>/=]|"[^"]*"|'[^']*')/gi,
	);
	return tokens.map((token, index) => (
		<span className={classifyToken(token, language)} key={`${index}-${token}`}>
			{token}
		</span>
	));
}

function CodeEditor({
	value,
	language,
	onChange,
}: {
	value: string;
	language: "html" | "css";
	onChange: (value: string) => void;
}) {
	const inputRef = useRef<HTMLTextAreaElement>(null);
	const mirrorRef = useRef<HTMLPreElement>(null);
	const gutterRef = useRef<HTMLDivElement>(null);
	const lines = value.split("\n");

	const handleScroll = (event: UIEvent<HTMLTextAreaElement>) => {
		if (mirrorRef.current) {
			mirrorRef.current.scrollTop = event.currentTarget.scrollTop;
			mirrorRef.current.scrollLeft = event.currentTarget.scrollLeft;
		}
		if (gutterRef.current)
			gutterRef.current.scrollTop = event.currentTarget.scrollTop;
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
		if (event.key !== "Tab") return;
		event.preventDefault();
		const input = event.currentTarget;
		const start = input.selectionStart;
		const end = input.selectionEnd;
		const next = `${value.slice(0, start)}  ${value.slice(end)}`;
		onChange(next);
		requestAnimationFrame(() => input.setSelectionRange(start + 2, start + 2));
	};

	return (
		<div className={styles.editorScroller}>
			<div className={styles.editorCanvas}>
				<div className={styles.lineNumbers} ref={gutterRef} aria-hidden="true">
					{lines.map((_, index) => (
						<span key={index}>{index + 1}</span>
					))}
				</div>
				<pre className={styles.codeMirror} ref={mirrorRef} aria-hidden="true">
					{lines.map((line, index) => (
						<span className={styles.codeLine} key={index}>
							{highlightLine(line || " ", language)}
							{"\n"}
						</span>
					))}
				</pre>
				<textarea
					ref={inputRef}
					className={styles.codeInput}
					aria-label={`${language.toUpperCase()} source editor`}
					spellCheck={false}
					autoCapitalize="off"
					autoCorrect="off"
					wrap="off"
					value={value}
					onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
						onChange(event.target.value)
					}
					onScroll={handleScroll}
					onKeyDown={handleKeyDown}
				/>
			</div>
		</div>
	);
}

function splitSlides(markdown: string) {
	return markdown
		.replace(/<player\b[\s\S]*?<\/player>/gi, "")
		.split(/^\s*---\s*$/m)
		.map((slide) => slide.trim())
		.filter(Boolean);
}

function RevealPresentation({
	source,
	hasPlayer = false,
	onApplyExample,
}: {
	source: string;
	hasPlayer?: boolean;
	onApplyExample?: () => void;
}) {
	const deckRef = useRef<HTMLDivElement>(null);
	const slides = splitSlides(source);

	useEffect(() => {
		if (!deckRef.current) return;
		let disposed = false;
		let deck: { destroy: () => void } | null = null;
		void Promise.all([
			import("reveal.js"),
			import("reveal.js/plugin/markdown"),
		]).then(([RevealModule, MarkdownModule]) => {
			if (disposed || !deckRef.current) return;
			const instance = new RevealModule.default(deckRef.current, {
				embedded: true,
				width: 440,
				height: 260,
				controls: true,
				progress: false,
				hash: false,
				center: false,
				keyboardCondition: "focused",
				transition: "fade",
				backgroundTransition: "none",
				markdown: { walkTokens: prepareMarkdownCodeAttributes },
				plugins: [MarkdownModule.default, MarkdownAttributes],
			});
			deck = instance;
			void instance.initialize({
				slideNumber: "c/t",
				progress: true,
			});
		});
		return () => {
			disposed = true;
			deck?.destroy();
		};
	}, [source, hasPlayer]);

	return (
		<div className={`reveal ${styles.revealDeck}`} ref={deckRef}>
			<div className="slides">
				{slides.map((slide, index) => (
					<section data-markdown="" key={`${index}-${slide.slice(0, 20)}`}>
						<textarea data-template defaultValue={slide} aria-hidden="true" />
					</section>
				))}
				{hasPlayer && (
					<section className={styles.miniPlayerSlide}>
						<p className={styles.miniPlayerEyebrow}>PLAYER · .slow-zone</p>
						<div className={styles.miniBeforeAfter}>
							<div>
								<span className={styles.miniBlock} />
								<small>before</small>
							</div>
							<b aria-hidden="true">→</b>
							<div>
								<span
									className={`${styles.miniBlock} ${styles.miniBlockActive}`}
								/>
								<small>after</small>
							</div>
						</div>
						<button
							type="button"
							className={styles.miniApplyButton}
							onClick={onApplyExample}
						>
							Apply the example
						</button>
					</section>
				)}
			</div>
		</div>
	);
}

function formatTime(seconds: number) {
	const minutes = Math.floor(seconds / 60)
		.toString()
		.padStart(2, "0");
	const remainder = Math.floor(seconds % 60)
		.toString()
		.padStart(2, "0");
	return `${minutes}:${remainder}`;
}

function getComputedInspector(
	root: HTMLElement | null,
	selector: string,
): InspectorValues {
	const element = root?.querySelector<HTMLElement>(selector);
	if (!element || !root?.ownerDocument.defaultView) {
		return {
			tag: "—",
			id: "—",
			className: "—",
			trigger: "—",
			width: "—",
			height: "—",
			background: "—",
			border: "—",
			margin: "—",
			padding: "—",
		};
	}
	const computed = root.ownerDocument.defaultView.getComputedStyle(element);
	return {
		tag: element.tagName.toLowerCase(),
		id: element.id || "—",
		className: element.className.toString() || "—",
		trigger: element.dataset.trigger || "—",
		width: computed.width,
		height: computed.height,
		background: computed.backgroundColor,
		border: `${computed.borderTopWidth} ${computed.borderTopStyle} ${computed.borderTopColor}`,
		margin: computed.margin,
		padding: computed.padding,
	};
}

export default function GameScreen({
	level,
	locale,
	sourceHtml,
	sourceCss,
	intro,
	tutorial,
	triggerRegistry,
	assetBase,
}: GameScreenData) {
	const [html, setHtml] = useState(sourceHtml);
	const [css, setCss] = useState(sourceCss);
	const [leftTab, setLeftTab] = useState<LeftTab>("tutorial");
	const [rightTab, setRightTab] = useState<RightTab>("css");
	const [worldView, setWorldView] = useState<WorldView>("world");
	const [profile, setProfile] = useState<"phone" | "tablet">("tablet");
	const [tutorialFlow, setTutorialFlow] = useState(true);
	const [quizHints, setQuizHints] = useState(true);
	const [showLayout, setShowLayout] = useState(true);
	const [showMeasurements, setShowMeasurements] = useState(true);
	const [selectedId, setSelectedId] = useState("#slow-platform");
	const [inspector, setInspector] = useState<InspectorValues>({
		tag: "div",
		id: "slow-platform",
		className: "platform slow-zone",
		trigger: "runner.slow",
		width: "152px",
		height: "40px",
		background: "rgb(0, 0, 255)",
		border: "2px solid rgb(77, 102, 127)",
		margin: "0px",
		padding: "0px",
	});
	const [scrollPosition, setScrollPosition] = useState(0);
	const [scrollMaximum, setScrollMaximum] = useState(1);
	const [runState, setRunState] = useState<RunState>("idle");
	const [runSeconds, setRunSeconds] = useState(0);
	const [lives, setLives] = useState(level.scoring.lives);
	const [gems, setGems] = useState(0);
	const [statusMessage, setStatusMessage] = useState("Ready when you are.");
	const [codeCount, setCodeCount] = useState(6);
	const [isExpanded, setIsExpanded] = useState(false);
	const [pinnedTile, setPinnedTile] = useState<string | null>(null);

	const viewportRef = useRef<HTMLDivElement>(null);
	const iframeRef = useRef<HTMLIFrameElement>(null);
	const runTimeoutRef = useRef<number | null>(null);
	const runIntervalRef = useRef<number | null>(null);
	const startedAtRef = useRef(0);
	const maxGems = level.simulation.gems.length;
	const allowedTrigger = level.allowedTriggers[0];
	const trigger = triggerRegistry.triggers.find(
		(entry) => entry.id === allowedTrigger,
	);

	useEffect(() => {
		const query = window.matchMedia("(max-width: 700px)");
		const updateProfile = () => setProfile(query.matches ? "phone" : "tablet");
		updateProfile();
		query.addEventListener("change", updateProfile);
		return () => query.removeEventListener("change", updateProfile);
	}, []);

	const applySandboxDocument = useCallback(() => {
		const document = iframeRef.current?.contentDocument;
		if (!document || !document.head || !document.body) return;
		document.documentElement.lang = "en";
		document.body.innerHTML = html;
		let engineStyle = document.getElementById(
			"game-engine-style",
		) as HTMLStyleElement | null;
		if (!engineStyle) {
			engineStyle = document.createElement("style");
			engineStyle.id = "game-engine-style";
			document.head.appendChild(engineStyle);
		}
		engineStyle.textContent = ENGINE_CSS;
		let userStyle = document.getElementById(
			"game-user-style",
		) as HTMLStyleElement | null;
		if (!userStyle) {
			userStyle = document.createElement("style");
			userStyle.id = "game-user-style";
			document.head.appendChild(userStyle);
		}
		userStyle.textContent = css;
	}, [css, html]);

	useEffect(() => {
		applySandboxDocument();
		const frameWindow = iframeRef.current?.contentWindow;
		const timer = window.setTimeout(() => {
			if (frameWindow)
				setInspector(
					getComputedInspector(
						iframeRef.current?.contentDocument?.body ?? null,
						selectedId,
					),
				);
			const units = countElements(html) + (countCssUnits(css) ?? 0);
			setCodeCount(units);
		}, 40);
		return () => window.clearTimeout(timer);
	}, [applySandboxDocument, html, css, selectedId]);

	useEffect(() => {
		const viewport = viewportRef.current;
		if (!viewport) return;
		const updateScroll = () => {
			setScrollPosition(viewport.scrollLeft);
			setScrollMaximum(
				Math.max(1, viewport.scrollWidth - viewport.clientWidth),
			);
		};
		updateScroll();
		const observer = new ResizeObserver(updateScroll);
		observer.observe(viewport);
		viewport.addEventListener("scroll", updateScroll, { passive: true });
		return () => {
			observer.disconnect();
			viewport.removeEventListener("scroll", updateScroll);
		};
	}, [worldView]);

	useEffect(
		() => () => {
			if (runTimeoutRef.current) window.clearTimeout(runTimeoutRef.current);
			if (runIntervalRef.current) window.clearInterval(runIntervalRef.current);
		},
		[],
	);

	const moveWorld = (amount: number) => {
		const viewport = viewportRef.current;
		if (viewport) viewport.scrollBy({ left: amount, behavior: "smooth" });
	};

	const clearRunTimers = () => {
		if (runTimeoutRef.current) window.clearTimeout(runTimeoutRef.current);
		if (runIntervalRef.current) window.clearInterval(runIntervalRef.current);
		runTimeoutRef.current = null;
		runIntervalRef.current = null;
	};

	const fillSelector = (selector: string) => {
		const region = level.slots[0]?.region ?? "routeSelector";
		setCss((current) => current.replaceAll(`{{${region}}}`, selector));
		setRightTab("css");
		setStatusMessage(`Filled ${selector} in the CSS editor.`);
	};

	const handleRun = () => {
		if (runState === "running") {
			clearRunTimers();
			setRunState("idle");
			setStatusMessage("Run paused. Your code is still here.");
			return;
		}
		try {
			if (css.includes("{{"))
				throw new Error(
					"Choose a selector for the highlighted slot before running.",
				);
			const validation = new CSSStyleSheet();
			validation.replaceSync(css);
		} catch (error) {
			setStatusMessage(
				error instanceof Error ? error.message : "Check the CSS and try again.",
			);
			setRunState("failed");
			return;
		}

		const document = iframeRef.current?.contentDocument;
		const element = document?.querySelector<HTMLElement>(
			`[data-trigger="${allowedTrigger}"]`,
		);
		const frameWindow = iframeRef.current?.contentWindow;
		const actualStyle =
			element && frameWindow && trigger
				? normalizeCss(
						frameWindow
							.getComputedStyle(element)
							.getPropertyValue(trigger.computedStyle.property),
					)
				: "";
		const expectedStyle = trigger
			? normalizeCss(trigger.computedStyle.equals)
			: "";
		const triggerMatched = Boolean(
			trigger &&
				level.allowedTriggers.includes(trigger.id) &&
				actualStyle === expectedStyle,
		);

		clearRunTimers();
		setRunSeconds(0);
		setRunState("running");
		setStatusMessage(
			triggerMatched
				? "Blue background matched runner.slow. The runner is moving."
				: "The runner passed the target without the slow trigger. Watch the route.",
		);
		startedAtRef.current = Date.now();
		runIntervalRef.current = window.setInterval(() => {
			setRunSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000));
		}, 250);
		const duration = triggerMatched ? 8200 : 5200;
		runTimeoutRef.current = window.setTimeout(() => {
			clearRunTimers();
			setRunSeconds(Math.ceil(duration / 1000));
			if (triggerMatched) {
				setRunState("complete");
				setGems(maxGems);
				setStatusMessage(
					"Level clear. The CSS selector matched the slow platform.",
				);
			} else {
				setRunState("failed");
				setLives((current) => Math.max(0, current - 1));
				setStatusMessage(
					"The trigger did not match. Adjust the CSS and try again.",
				);
			}
		}, duration);
	};

	const activeCode = rightTab === "html" ? html : css;
	const activeLanguage = rightTab === "html" ? "html" : "css";
	const budgetPoints =
		codeCount <= level.scoring.levelBudget
			? 30
			: Math.max(
					0,
					Math.round(30 * (2 - codeCount / level.scoring.levelBudget)),
				);
	const displayView =
		worldView === "world"
			? "World"
			: worldView === "source"
				? "Source"
				: "Split";

	return (
		<main className={styles.gameScreen} data-profile={profile}>
			<div className={styles.gameFrame}>
				<header className={styles.hud}>
					<a className={styles.brand} href="#game" aria-label="Gem Runner home">
						<img src={`${assetBase}/gem.png`} alt="" />
						<span>GEM RUNNER</span>
					</a>
					<div className={styles.levelName}>
						<span className={styles.worldLabel}>W1: SELECTOR SWITCHYARD</span>
						<strong>L1: {locale.title}</strong>
					</div>
					<div
						className={styles.hudStat}
						aria-label={`Gems ${gems} of ${maxGems}`}
					>
						<img src={`${assetBase}/gem.png`} alt="" />
						<span>
							{gems}/{maxGems}
						</span>
					</div>
					<div
						className={styles.hudStat}
						aria-label={`${lives} lives remaining`}
					>
						<span className={styles.heartGroup}>
							{Array.from({ length: level.scoring.lives }, (_, index) => (
								<span
									className={index < lives ? styles.heart : styles.heartLost}
									key={index}
								>
									♥
								</span>
							))}
						</span>
					</div>
					<div
						className={styles.hudStat}
						aria-label={`Elapsed time ${formatTime(runSeconds)}`}
					>
						<span className={styles.timerIcon} aria-hidden="true">
							◷
						</span>
						<span className={styles.timerValue}>{formatTime(runSeconds)}</span>
					</div>
					<button
						className={styles.settingsButton}
						type="button"
						aria-label="Open options"
						onClick={() => setRightTab("options")}
					>
						⚙
					</button>
				</header>

				<section className={styles.worldSection} aria-label="Pilot level world">
					<div className={styles.worldViewport} ref={viewportRef}>
						{worldView === "source" ? (
							<div className={styles.sourceWorld}>
								<div>
									<span>HTML</span>
									<pre>{html}</pre>
								</div>
								<div>
									<span>CSS</span>
									<pre>{css}</pre>
								</div>
							</div>
						) : worldView === "split" ? (
							<div className={styles.splitWorld}>
								<WorldCanvas
									assetBase={assetBase}
									iframeRef={iframeRef}
									onIframeLoad={applySandboxDocument}
									runState={runState}
									showLayout={showLayout}
									showMeasurements={showMeasurements}
									scrollPosition={scrollPosition}
									pinnedTile={pinnedTile}
									onPinTile={setPinnedTile}
									selectedId={selectedId}
									onSelect={setSelectedId}
									worldWidth={WORLD_WIDTH}
								/>
								<div className={styles.splitSource}>
									<strong>HTML + CSS</strong>
									<pre>{`${html}\n\n${css}`}</pre>
								</div>
							</div>
						) : (
							<WorldCanvas
								assetBase={assetBase}
								iframeRef={iframeRef}
								onIframeLoad={applySandboxDocument}
								runState={runState}
								showLayout={showLayout}
								showMeasurements={showMeasurements}
								scrollPosition={scrollPosition}
								pinnedTile={pinnedTile}
								onPinTile={setPinnedTile}
								selectedId={selectedId}
								onSelect={setSelectedId}
								worldWidth={WORLD_WIDTH}
							/>
						)}
						{runState === "complete" && (
							<div className={styles.runToast} role="status">
								LEVEL CLEAR <span>+30</span>
							</div>
						)}
						{runState === "failed" && (
							<div className={styles.runToastError} role="status">
								{lives === 0 ? "OUT OF LIVES" : "TRY A DIFFERENT SELECTOR"}
							</div>
						)}
					</div>
					<div className={styles.worldNavigation}>
						<button
							type="button"
							className={styles.scrollArrow}
							onClick={() => moveWorld(-220)}
							aria-label="Scroll world left"
						>
							‹
						</button>
						<div className={styles.scrollTrackWrap}>
							<input
								aria-label="World scroll position"
								className={styles.scrollTrack}
								type="range"
								min={0}
								max={scrollMaximum}
								value={Math.min(scrollPosition, scrollMaximum)}
								onChange={(event) => {
									if (viewportRef.current)
										viewportRef.current.scrollLeft = Number(event.target.value);
								}}
							/>
						</div>
						<button
							type="button"
							className={styles.scrollArrow}
							onClick={() => moveWorld(220)}
							aria-label="Scroll world right"
						>
							›
						</button>
					</div>
				</section>

				<section className={styles.workbench} aria-label="Level workbench">
					<div className={styles.leftWorkbench}>
						<nav
							className={styles.leftTabs}
							role="tablist"
							aria-label="Learning panels"
						>
							<TabButton
								active={leftTab === "tutorial"}
								onClick={() => setLeftTab("tutorial")}
							>
								▣ <span>Tutorial</span>
							</TabButton>
							<TabButton
								active={leftTab === "objective"}
								onClick={() => setLeftTab("objective")}
							>
								◎ <span>Objective</span>
							</TabButton>
							<TabButton
								active={leftTab === "inspector"}
								onClick={() => setLeftTab("inspector")}
							>
								▱ <span>Inspector</span>
							</TabButton>
						</nav>
						<div className={styles.learningPanel}>
							{leftTab === "tutorial" && (
								<RevealPresentation
									source={`${intro}\n---\n${tutorial}`}
									hasPlayer={/<player\b/i.test(tutorial)}
									onApplyExample={() => fillSelector(".slow-zone")}
								/>
							)}
							{leftTab === "objective" && (
								<RevealPresentation
									source={`## Objective\n\n${locale.objective}`}
								/>
							)}
							{leftTab === "inspector" && (
								<InspectorPanel selectedId={selectedId} values={inspector} />
							)}
						</div>
					</div>

					<div className={styles.rightWorkbench}>
						<div className={styles.editorHeader}>
							<nav
								className={styles.editorTabs}
								role="tablist"
								aria-label="Editor panels"
							>
								<TabButton
									compact
									active={rightTab === "html"}
									onClick={() => setRightTab("html")}
								>
									‹› <span>HTML</span>
								</TabButton>
								<TabButton
									compact
									active={rightTab === "css"}
									onClick={() => setRightTab("css")}
								>
									# <span>CSS</span>
								</TabButton>
								<TabButton
									compact
									active={rightTab === "options"}
									onClick={() => setRightTab("options")}
								>
									⚙ <span>Options</span>
								</TabButton>
							</nav>
							{rightTab !== "options" && (
								<button
									className={styles.expandButton}
									type="button"
									onClick={() => setIsExpanded((current) => !current)}
									aria-label={isExpanded ? "Collapse editor" : "Expand editor"}
								>
									{isExpanded ? "↙" : "⛶"}
								</button>
							)}
							<button
								className={styles.runButton}
								type="button"
								onClick={handleRun}
								data-running={runState === "running"}
							>
								<span aria-hidden="true">
									{runState === "running" ? "Ⅱ" : "▶"}
								</span>
								<span>{runState === "running" ? "Pause" : "Run"}</span>
							</button>
						</div>
						<div
							className={`${styles.editorPanel} ${isExpanded ? styles.editorExpanded : ""}`}
						>
							{rightTab === "options" ? (
								<OptionsPanel
									worldView={worldView}
									setWorldView={setWorldView}
									showLayout={showLayout}
									setShowLayout={setShowLayout}
									showMeasurements={showMeasurements}
									setShowMeasurements={setShowMeasurements}
									tutorialFlow={tutorialFlow}
									setTutorialFlow={setTutorialFlow}
									quizHints={quizHints}
									setQuizHints={setQuizHints}
									profile={profile}
									codeCount={codeCount}
									budget={level.scoring.levelBudget}
									budgetPoints={budgetPoints}
									values={inspector}
								/>
							) : (
								<div className={styles.editorBody}>
									<div className={styles.editorSurface}>
										<CodeEditor
											language={activeLanguage}
											value={activeCode}
											onChange={rightTab === "html" ? setHtml : setCss}
										/>
									</div>
									<div className={styles.editorFooter}>
										<span>
											<i className={styles.readyDot} />{" "}
											{runState === "failed"
												? "Check selector target"
												: statusMessage}
										</span>
										<span className={styles.codeCount}>
											{codeCount} / {level.scoring.levelBudget}
										</span>
									</div>
								</div>
							)}
						</div>
					</div>
				</section>
			</div>
		</main>
	);
}

function TabButton({
	children,
	active,
	onClick,
	compact = false,
}: {
	children: ReactNode;
	active: boolean;
	onClick: () => void;
	compact?: boolean;
}) {
	return (
		<button
			type="button"
			role="tab"
			aria-selected={active}
			onClick={onClick}
			className={`${styles.tabButton} ${active ? styles.tabActive : ""} ${compact ? styles.tabCompact : ""}`}
		>
			{children}
		</button>
	);
}

function WorldCanvas({
	assetBase,
	iframeRef,
	onIframeLoad,
	runState,
	showLayout,
	showMeasurements,
	scrollPosition,
	pinnedTile,
	onPinTile,
	selectedId,
	onSelect,
	worldWidth,
}: {
	assetBase: string;
	iframeRef: RefObject<HTMLIFrameElement | null>;
	onIframeLoad: () => void;
	runState: RunState;
	showLayout: boolean;
	showMeasurements: boolean;
	scrollPosition: number;
	pinnedTile: string | null;
	onPinTile: (id: string | null) => void;
	selectedId: string;
	onSelect: (id: string) => void;
	worldWidth: number;
}) {
	return (
		<div
			className={styles.worldCanvas}
			style={
				{
					width: worldWidth,
					"--runner-travel": `${worldWidth - 360}px`,
					"--sky-shift": `${scrollPosition * 0.94}px`,
					"--far-shift": `${scrollPosition * 0.78}px`,
					"--near-shift": `${scrollPosition * 0.55}px`,
				} as CSSProperties
			}
			data-run-state={runState}
		>
			<img
				className={`${styles.parallaxLayer} ${styles.skyLayer}`}
				src={`${assetBase}/bg-3.png`}
				alt=""
			/>
			<img
				className={`${styles.parallaxLayer} ${styles.farLayer}`}
				src={`${assetBase}/bg-2.png`}
				alt=""
			/>
			<img
				className={`${styles.parallaxLayer} ${styles.nearLayer}`}
				src={`${assetBase}/bg-1.png`}
				alt=""
			/>
			<div className={styles.world} aria-label="World tiles">
				<Tile
					id="start"
					html='<div class="composite start"><img id="#start" src="start" /><div class="block" /></div>'
					pinned={pinnedTile === "start"}
					onToggle={() => onPinTile(pinnedTile === "start" ? null : "start")}
				>
					<span className={styles.startComposite} aria-hidden="true">
						<span className={styles.startMarker}>START</span>
						<span className={styles.block} />
					</span>
				</Tile>
				{Array.from({ length: 10 }, (_, index) => (
					<Tile
						key={index}
						id={`ground-${index + 1}`}
						html='<div class="block" />'
						pinned={pinnedTile === `ground-${index + 1}`}
						onToggle={() =>
							onPinTile(
								pinnedTile === `ground-${index + 1}`
									? null
									: `ground-${index + 1}`,
							)
						}
					>
						<span className={styles.block} aria-hidden="true" />
					</Tile>
				))}
				<Tile
					id="final"
					html='<div class="composite final"><img src="/tiles/portal-shimmer.gif" id="#final" /><div class="block" /></div>'
					pinned={pinnedTile === "final"}
					onToggle={() => onPinTile(pinnedTile === "final" ? null : "final")}
				>
					<span className={styles.finalComposite} aria-hidden="true">
						<img src={`${assetBase}/portal-shimmer.gif`} alt="" />
						<span className={styles.block} />
					</span>
				</Tile>
			</div>
			<iframe
				ref={iframeRef}
				className={styles.levelFrame}
				title="Rendered pilot level"
				sandbox="allow-same-origin"
				srcDoc="<!doctype html><html><head><meta charset='utf-8'><style>html,body{margin:0;background:transparent}</style></head><body></body></html>"
				onLoad={onIframeLoad}
			/>
			{showLayout && (
				<div className={styles.measureOverlay} aria-hidden="true" />
			)}
			{showMeasurements && (
				<div className={styles.measureGuides} aria-hidden="true">
					<span>152 × 40 px</span>
					<i />
				</div>
			)}
			<button
				type="button"
				className={`${styles.elementLabel} ${styles.labelSlow} ${selectedId === "#slow-platform" ? styles.labelSelected : ""}`}
				onClick={() => onSelect("#slow-platform")}
			>
				.slow-zone<span>↓</span>
			</button>
			<button
				type="button"
				className={`${styles.elementLabel} ${styles.labelGem} ${selectedId === "#gem-1" ? styles.labelSelected : ""}`}
				onClick={() => onSelect("#gem-1")}
			>
				#gem-1<span>↓</span>
			</button>
			<button
				type="button"
				className={`${styles.elementLabel} ${styles.labelExit} ${selectedId === "#exit" ? styles.labelSelected : ""}`}
				onClick={() => onSelect("#exit")}
			>
				#exit<span>↓</span>
			</button>
			<div className={styles.runner} aria-label="Autonomous runner">
				<img src={`${assetBase}/run.gif`} alt="" />
			</div>
		</div>
	);
}

function Tile({
	id,
	html,
	pinned,
	onToggle,
	children,
}: {
	id: string;
	html: string;
	pinned: boolean;
	onToggle: () => void;
	children: ReactNode;
}) {
	return (
		<button
			type="button"
			className={`${styles.worldTile} ${pinned ? styles.tilePinned : ""}`}
			aria-label={`${id} tile; click to ${pinned ? "close" : "pin"} its HTML`}
			aria-expanded={pinned}
			onClick={onToggle}
		>
			{children}
			<span className={styles.tileTooltip} role="tooltip">
				<code>{html}</code>
			</span>
		</button>
	);
}

function InspectorPanel({
	selectedId,
	values,
}: {
	selectedId: string;
	values: InspectorValues;
}) {
	return (
		<div className={styles.inspectorPanel}>
			<div className={styles.inspectorHeading}>
				<span className={styles.inspectorIcon}>▱</span>
				<div>
					<span>SELECTED ELEMENT</span>
					<strong>{selectedId}</strong>
				</div>
			</div>
			<div className={styles.elementMarkup}>
				&lt;{values.tag} id="{values.id}" class="{values.className}"&gt;
			</div>
			<dl className={styles.computedList}>
				<div>
					<dt>data-trigger</dt>
					<dd>{values.trigger}</dd>
				</div>
				<div>
					<dt>width × height</dt>
					<dd>
						{values.width} × {values.height}
					</dd>
				</div>
				<div>
					<dt>background</dt>
					<dd>
						<i
							className={styles.colorSwatch}
							style={{ backgroundColor: values.background }}
						/>
						{values.background}
					</dd>
				</div>
				<div>
					<dt>border</dt>
					<dd>{values.border}</dd>
				</div>
				<div>
					<dt>margin</dt>
					<dd>{values.margin}</dd>
				</div>
				<div>
					<dt>padding</dt>
					<dd>{values.padding}</dd>
				</div>
			</dl>
			<p className={styles.inspectorNote}>
				Computed from the current HTML and CSS.
			</p>
		</div>
	);
}

function OptionsPanel({
	worldView,
	setWorldView,
	showLayout,
	setShowLayout,
	showMeasurements,
	setShowMeasurements,
	tutorialFlow,
	setTutorialFlow,
	quizHints,
	setQuizHints,
	profile,
	codeCount,
	budget,
	budgetPoints,
	values,
}: {
	worldView: WorldView;
	setWorldView: (view: WorldView) => void;
	showLayout: boolean;
	setShowLayout: (value: boolean) => void;
	showMeasurements: boolean;
	setShowMeasurements: (value: boolean) => void;
	tutorialFlow: boolean;
	setTutorialFlow: (value: boolean) => void;
	quizHints: boolean;
	setQuizHints: (value: boolean) => void;
	profile: "phone" | "tablet";
	codeCount: number;
	budget: number;
	budgetPoints: number;
	values: InspectorValues;
}) {
	const viewButtons: Array<[WorldView, string]> = [
		["world", "World"],
		["source", "Source"],
		["split", "Split"],
	];
	return (
		<div className={styles.optionsPanel}>
			<section className={styles.optionSection}>
				<h2>WORLD VIEW</h2>
				<div
					className={styles.segmentedControl}
					role="group"
					aria-label="World or source view"
				>
					{viewButtons.map(([value, label]) => (
						<button
							key={value}
							type="button"
							aria-pressed={worldView === value}
							onClick={() => setWorldView(value)}
						>
							{label}
						</button>
					))}
				</div>
				<p>Show the rendered world, source document, or both.</p>
			</section>
			<section className={styles.optionSection}>
				<h2>LAYOUT TOOLS</h2>
				<ToggleRow
					label="Show layout"
					checked={showLayout}
					onChange={setShowLayout}
				/>
				<ToggleRow
					label="Show measurements"
					checked={showMeasurements}
					onChange={setShowMeasurements}
				/>
				<div className={styles.boxModelLegend}>
					<strong>BOX MODEL · {selectedIdLabel(values.id)}</strong>
					<div className={styles.boxOuter}>
						<span>margin</span>
						<div className={styles.boxBorder}>
							<span>border</span>
							<div className={styles.boxPadding}>
								<span>padding</span>
								<div className={styles.boxContent}>
									content
									<br />
									{values.width} × {values.height}
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
			<section className={styles.optionSection}>
				<h2>LEARNING</h2>
				<ToggleRow
					label="Tutorial flow"
					checked={tutorialFlow}
					onChange={setTutorialFlow}
				/>
				<ToggleRow
					label="Enable Quiz Hints"
					checked={quizHints}
					onChange={setQuizHints}
				/>
				<div className={styles.profileLine}>
					<span>DEVICE PROFILE</span>
					<strong>{profile.toUpperCase()}</strong>
				</div>
			</section>
			<section className={styles.optionSection}>
				<h2>LEVEL BUDGET</h2>
				<div className={styles.budgetLine}>
					<span>
						{codeCount} / {budget} source units
					</span>
					<strong>{budgetPoints}/30 pts</strong>
					<i>
						<b
							style={{ width: `${Math.min(100, (codeCount / budget) * 100)}%` }}
						/>
					</i>
				</div>
				<p>Counts HTML elements, CSS selectors, declarations, and at-rules.</p>
			</section>
		</div>
	);
}

function selectedIdLabel(id: string) {
	return id.replace(/^#/, ".");
}

function ToggleRow({
	label,
	checked,
	onChange,
}: {
	label: string;
	checked: boolean;
	onChange: (value: boolean) => void;
}) {
	return (
		<label className={styles.toggleRow}>
			<span>{label}</span>
			<input
				type="checkbox"
				checked={checked}
				onChange={(event) => onChange(event.target.checked)}
			/>
			<i aria-hidden="true" />
		</label>
	);
}

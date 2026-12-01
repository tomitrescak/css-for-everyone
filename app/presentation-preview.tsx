/** biome-ignore-all lint/security/noDangerouslySetInnerHtml: <explanation> */
"use client";

import { Deck, Markdown, Slide } from "@revealjs/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { RevealApi } from "reveal.js";
import RevealHighlight from "reveal.js/plugin/highlight";
import { type ContentVersion, versionMarkupContent } from "./content-version";
import {
	MarkdownAttributes,
	prepareMarkdownCodeAttributes,
} from "./markdown-attributes";
import styles from "./presentation-preview.module.css";

function safeSlideMarkup(source: string, contentVersion?: ContentVersion) {
	if (typeof DOMParser === "undefined") {
		const fallback = source.replace(
			/<\/?(?:script|style|iframe|object|embed|link|meta)\b[^>]*>/gi,
			"",
		);
		return fallback
			.split(/(?=<section\b)/i)
			.map((slide) => slide.replace(/^<section[^>]*>|<\/section>$/gi, ""))
			.filter(Boolean);
	}
	const parser = new DOMParser();
	const parsed = parser.parseFromString(`<body>${source}</body>`, "text/html");
	parsed
		.querySelectorAll("script, object, embed, link, meta")
		.forEach((node) => node.remove());
	parsed.querySelectorAll("style").forEach((style) => {
		if (typeof CSSScopeRule === "undefined")
			throw new Error(
				"Your browser does not support scoped slide styles. Please update your browser.",
			);
		const sheet = new CSSStyleSheet();
		sheet.replaceSync(style.textContent ?? "");
		// Normalize malformed CSS before confining selectors to the style's parent.
		const rules = Array.from(sheet.cssRules, (rule) => rule.cssText).join("\n");
		// CSS strings must not close the style element when this HTML is reparsed.
		style.textContent = `@scope {\n${rules}\n}`.replace(/<\/style/gi, "<\\/style");
	});
	parsed.querySelectorAll("iframe").forEach((frame) => {
		const sourceUrl = frame.getAttribute("src");
		try {
			const parsedUrl = new URL(sourceUrl ?? "", window.location.origin);
			const isRunnerEmbedPath =
				/^\/gem-runner\/[^/]+\/[^/]+\/[^/]+\/embed\/?$/.test(
					parsedUrl.pathname,
				);
			if (parsedUrl.origin !== window.location.origin || !isRunnerEmbedPath) {
				frame.remove();
				return;
			}
			frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
			frame.setAttribute("loading", "lazy");
			frame.setAttribute("referrerpolicy", "no-referrer");
		} catch {
			frame.remove();
		}
	});
	parsed.querySelectorAll("*").forEach((element) => {
		Array.from(element.attributes).forEach((attribute) => {
			if (/^on/i.test(attribute.name) || attribute.name === "srcdoc")
				element.removeAttribute(attribute.name);
			if (
				["href", "src", "xlink:href"].includes(attribute.name.toLowerCase()) &&
				/^\s*javascript:/i.test(attribute.value)
			) {
				element.removeAttribute(attribute.name);
			}
		});
	});
	versionMarkupContent(parsed.body, contentVersion);
	const sections = Array.from(parsed.body.querySelectorAll(":scope > section"));
	if (sections.length) return sections.map((section) => section.innerHTML);
	return [parsed.body.innerHTML || "<p>Start writing slide HTML.</p>"];
}

export default function PresentationPreview({
	source,
	format = "html",
	delay = 500,
	contentVersion,
	wide = false,
	rememberCurrentSlide = false,
	activeSlideIndex,
	onActiveSlideChange,
}: {
	/** Array entries define explicit slides. Embedded styles are scoped to their parent element. */
	source: string | string[];
	format?: "html" | "markdown";
	delay?: number;
	contentVersion?: ContentVersion;
	wide?: boolean;
	rememberCurrentSlide?: boolean;
	activeSlideIndex?: number;
	onActiveSlideChange?: (index: number) => void;
}) {
	const [settledSource, setSettledSource] = useState(source);
	const hostRef = useRef<HTMLDivElement>(null);
	const [shadowRoot, setShadowRoot] = useState<ShadowRoot | null>(null);
	const [revealStylesLoaded, setRevealStylesLoaded] = useState(false);
	const [themeStylesLoaded, setThemeStylesLoaded] = useState(false);
	const [styleError, setStyleError] = useState<Error | null>(null);
	const deckRef = useRef<RevealApi | null>(null);
	const currentPosition = useRef({ horizontal: 0, vertical: 0, fragment: -1 });

	useEffect(() => {
		const host = hostRef.current;
		if (host)
			setShadowRoot(host.shadowRoot ?? host.attachShadow({ mode: "open" }));
	}, []);

	// Reveal only re-fits on window resize, so follow the container's own size too.
	useEffect(() => {
		const host = hostRef.current;
		if (!host) return;
		const observer = new ResizeObserver(() => deckRef.current?.layout());
		observer.observe(host);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (!shadowRoot) return;
		const moveAnimationStyles = (event: Event) => {
			if (!("sheet" in event) || !(event.sheet instanceof HTMLStyleElement))
				return;
			// Reveal creates this sheet in document.head, outside the slides' CSS scope.
			shadowRoot.appendChild(event.sheet);
		};
		shadowRoot.addEventListener("autoanimate", moveAnimationStyles);
		return () => shadowRoot.removeEventListener("autoanimate", moveAnimationStyles);
	}, [shadowRoot]);

	useEffect(() => {
		const timeout = window.setTimeout(() => setSettledSource(source), delay);
		return () => window.clearTimeout(timeout);
	}, [source, delay]);

	useEffect(() => {
		if (activeSlideIndex === undefined || !deckRef.current) return;
		const index = Math.max(
			0,
			Math.min(activeSlideIndex, deckRef.current.getSlides().length - 1),
		);
		if (index >= 0) deckRef.current.slide(index);
	}, [activeSlideIndex]);

	const sources = Array.isArray(settledSource)
		? settledSource
		: [settledSource];
	const slides =
		format === "html"
			? sources.flatMap((slide) => safeSlideMarkup(slide, contentVersion))
			: [];
	const markdownOptions = useMemo(
		() => ({
			gfm: true,
			walkTokens: prepareMarkdownCodeAttributes,
			hooks: {
				postprocess: (html: string) =>
					safeSlideMarkup(html, contentVersion).join("\n"),
			},
		}),
		[contentVersion],
	);
	if (styleError) throw styleError;

	return (
		<div className={`${styles.presentationPreview} presentationPreview`}>
			<div ref={hostRef} className={styles.presentationHost} />
			{shadowRoot &&
				createPortal(
					<div
						className="presentationIsolation"
						style={{
							all: "initial",
							display: "block",
							width: "100%",
							height: "100%",
						}}
						onPointerDown={(event) => {
							// Reveal's document listener cannot see targets inside a shadow root.
							event.stopPropagation();
						}}
						onKeyDown={(event) => {
							const target = event.target;
							if (
								target instanceof HTMLElement &&
								(target.isContentEditable ||
									target.closest("input, textarea, select"))
							)
								event.stopPropagation();
						}}
					>
						<link
							rel="stylesheet"
							href="/presentation-reveal.css"
							onLoad={() => setRevealStylesLoaded(true)}
							onError={() =>
								setStyleError(
									new Error("Unable to load Reveal presentation styles."),
								)
							}
						/>
						<link
							rel="stylesheet"
							href="/game/presentation-preview.css?v=5"
							onLoad={() => setThemeStylesLoaded(true)}
							onError={() =>
								setStyleError(
									new Error("Unable to load the presentation theme."),
								)
							}
						/>
						{revealStylesLoaded && themeStylesLoaded && (
							<Deck
								key={JSON.stringify([format, settledSource])}
								className={`presentationDeck${wide ? " presentationDeckWide" : ""}`}
								plugins={
									format === "markdown"
										? [MarkdownAttributes, RevealHighlight]
										: [RevealHighlight]
								}
								config={{
									embedded: true,
									width: wide ? 800 : 640,
									height: wide ? 680 : 640,
									margin: 0.01,
									controls: true,
									progress: false,
									slideNumber: "c/t",
									scrollActivationWidth: 0,
									display: "flex",
									center: true,
									keyboardCondition: "focused",
									transition: "fade",
								}}
								deckRef={deckRef}
								onReady={(deck) => {
									if (!rememberCurrentSlide && activeSlideIndex === undefined)
										return;
									window.requestAnimationFrame(() => {
										const lastHorizontal = deck.getSlides().length - 1;
										if (lastHorizontal < 0) return;
										const horizontal = Math.max(
											0,
											Math.min(
												activeSlideIndex ?? currentPosition.current.horizontal,
												lastHorizontal,
											),
										);
										deck.slide(
											horizontal,
											currentPosition.current.vertical,
											currentPosition.current.fragment >= 0
												? currentPosition.current.fragment
												: undefined,
										);
									});
								}}
								onSlideChange={() => {
									const state = deckRef.current?.getState();
									if (!state) return;
									if (rememberCurrentSlide) {
										currentPosition.current = {
											horizontal: state.indexh,
											vertical: state.indexv,
											fragment: state.indexf,
										};
									}
									// Ignore positions emitted by the previous deck during the debounce
									// window; its slide count may be stale after adding/removing slides.
									if (settledSource === source)
										onActiveSlideChange?.(state.indexh);
								}}
							>
								{format === "markdown"
									? sources.map((slide, index) => (
											<Markdown
												key={index}
												className="presentationSlideContent"
												// State-owned slides must not split on Markdown typed inside them.
												separator={
													Array.isArray(settledSource) ? "(?!)" : undefined
												}
												verticalSeparator={null}
												options={markdownOptions}
											>
												{Array.isArray(settledSource) && !slide.trim()
													? "&nbsp;"
													: slide}
											</Markdown>
										))
									: slides.map((slide, index) => (
											<Slide
												key={`${
													// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
													index
												}-${slide.slice(0, 24)}`}
											>
												<div
													className="presentationSlideContent"
													dangerouslySetInnerHTML={{ __html: slide }}
												/>
											</Slide>
										))}
							</Deck>
						)}
					</div>,
					shadowRoot,
				)}
		</div>
	);
}

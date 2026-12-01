"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./campaign.module.css";
import { type CssDeclaration, inspectedSelector, readSetComputedStyles } from "./world-computed-css";

export type WorldDefinitions = Map<Element, { html: string; label: string }>;

export function worldElementAtPoint(
	document: Document | null,
	definitions: WorldDefinitions,
	x: number,
	y: number,
) {
	let element = document?.elementFromPoint(x, y) ?? null;
	while (element && !definitions.has(element)) element = element.parentElement;
	return element;
}

export function ComputedCssRule({
	selector,
	declarations,
}: {
	selector: string;
	declarations: CssDeclaration[];
}) {
	const [showDefaults, setShowDefaults] = useState(false);
	const visible = showDefaults ? declarations : declarations.filter(([, , authored]) => authored);
	return (
		<>
			<label className={styles.computedToggle}>
				<input type="checkbox" checked={showDefaults} onChange={(event) => setShowDefaults(event.target.checked)} />
				Show default values
			</label>
			{!visible.length ? (
				<p>{declarations.length ? "No CSS properties were set by you. Turn on default values to see every computed property." : "No CSS properties are set on this element."}</p>
			) : (
		<pre aria-label="Computed CSS" tabIndex={0}><code>
			<span className={styles.markupTag}>{selector}</span>{" {\n"}
			{visible.map(([property, value]) => (
				<span key={property}>
					{"  "}<span className={styles.markupAttribute}>{property}</span>{": "}
					<span className={styles.markupValue}>{value}</span>{";\n"}
				</span>
			))}
			{"}"}
		</code></pre>
			)}
		</>
	);
}

export function ComputedWorldStyles({
	definitionsRef,
	elementIndex,
	css,
}: {
	definitionsRef: RefObject<WorldDefinitions>;
	elementIndex: number | null;
	css: string;
}) {
	const [rule, setRule] = useState<{ selector: string; declarations: CssDeclaration[] } | null>(null);

	useEffect(() => {
		if (elementIndex === null) return;
		const update = () => {
			const element = Array.from(definitionsRef.current.keys())[elementIndex];
			if (!element) {
				setRule(null);
				return;
			}
			setRule({
				selector: inspectedSelector(element.localName, element.id, element.getAttribute("class") ?? ""),
				declarations: readSetComputedStyles(element),
			});
		};
		const frame = requestAnimationFrame(update);
		window.addEventListener("resize", update);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("resize", update);
		};
	}, [definitionsRef, elementIndex, css]);

	return (
		<section className={styles.computedInspector} aria-label="Inspector">
			<h2>Computed styles</h2>
			{elementIndex === null || !rule ? (
				<p>Click an element in the game view to inspect its CSS.</p>
			) : (
				<ComputedCssRule {...rule} />
			)}
		</section>
	);
}

export function readWorldDefinitions(root: Element): WorldDefinitions {
	return new Map(
		Array.from(root.querySelectorAll("*"))
			.filter((element) => !element.matches(".path,.tile-label,style,script"))
			.map((element) => [
				element,
				{
					html: element.outerHTML,
					label: Array.from(element.attributes, ({ name, value }) => {
						if (name === "class") return value.trim().split(/\s+/).filter(Boolean).map((token) => `.${token}`).join(" ");
						if (name === "id") return value ? `#${value}` : "";
						if (name === "style") return value;
						return value ? `${name}="${value}"` : name;
					}).filter(Boolean).join(" "),
				},
			]),
	);
}

function HighlightedHtml({ html }: { html: string }) {
	const parts = html.split(/(<!--[\s\S]*?-->|<\/?[\w:-]+(?:"[^"]*"|'[^']*'|[^'"<>])*?>)/g);
	return parts.map((part, index) => {
		if (part.startsWith("<!--"))
			return <span key={index} className={styles.markupComment}>{part}</span>;
		if (!part.startsWith("<") || index % 2 === 0) return part;
		const tokens = part.match(/<\/?[\w:-]+|\/?>|=|"[^"]*"|'[^']*'|[^\s=>]+|\s+/g) ?? [];
		return <span key={index} className={styles.markupTag}>{tokens.map((token, i) => {
			const color = /^["']/.test(token) ? styles.markupValue
				: i > 0 && /^[^\s=/>]/.test(token) ? styles.markupAttribute
				: undefined;
			return color ? <span key={i} className={color}>{token}</span> : token;
		})}</span>;
	});
}

export default function RunnerWorldInspection({
	frameRef,
	viewportRef,
	definitionsRef,
	autoAnnotate,
}: {
	frameRef: RefObject<HTMLIFrameElement | null>;
	viewportRef: RefObject<HTMLDivElement | null>;
	definitionsRef: RefObject<WorldDefinitions>;
	autoAnnotate: boolean;
}) {
	const annotationsRef = useRef<HTMLDivElement>(null);
	const [hover, setHover] = useState<{ html: string; x: number; y: number; above: boolean } | null>(null);
	const [formatted, setFormatted] = useState<{ source: string; html: string } | null>(null);
	const hoveredSource = hover?.html;

	useEffect(() => {
		if (!hoveredSource) return;
		let cancelled = false;
		void Promise.all([import("prettier/standalone"), import("prettier/plugins/html")])
			.then(async ([prettier, plugin]) => {
				if (cancelled) return;
				const html = await prettier.format(hoveredSource, {
					parser: "html",
					plugins: [plugin],
					printWidth: 42,
				});
				if (!cancelled) setFormatted({ source: hoveredSource, html: html.trimEnd() });
			})
			.catch((error) => {
				if (!cancelled) console.warn("Unable to format the hovered element's HTML.", error);
			});
		return () => { cancelled = true; };
	}, [hoveredSource]);

	useEffect(() => {
		const frame = frameRef.current;
		const viewport = viewportRef.current;
		if (!frame || !viewport) return;
		const clear = () => setHover(null);
		const inspect = (event: PointerEvent) => {
			if (event.pointerType === "touch" || event.buttons) {
				clear();
				return;
			}
			const document = frame.contentDocument;
			const rect = frame.getBoundingClientRect();
			const insideFrame = event.currentTarget === document;
			const x = insideFrame ? event.clientX : event.clientX - rect.left;
			const y = insideFrame ? event.clientY : event.clientY - rect.top;
			const element = worldElementAtPoint(document, definitionsRef.current, x, y);
			const definition = element && definitionsRef.current.get(element);
			if (!definition) {
				clear();
				return;
			}
			const screenX = rect.left + x;
			const screenY = rect.top + y;
			setHover((current) => current?.html === definition.html ? current : {
				html: definition.html,
				x: screenX,
				y: screenY,
				above: screenY > window.innerHeight / 2,
			});
		};
		let iframeDocument: Document | null = null;
		const unbindFrame = () => {
			iframeDocument?.removeEventListener("pointermove", inspect);
			iframeDocument?.removeEventListener("pointerdown", clear);
			iframeDocument?.removeEventListener("pointerleave", clear);
		};
		const bindFrame = () => {
			unbindFrame();
			clear();
			iframeDocument = frame.contentDocument;
			iframeDocument?.addEventListener("pointermove", inspect);
			iframeDocument?.addEventListener("pointerdown", clear);
			iframeDocument?.addEventListener("pointerleave", clear);
		};
		bindFrame();
		frame.addEventListener("load", bindFrame);
		viewport.addEventListener("pointermove", inspect);
		viewport.addEventListener("pointerdown", clear);
		viewport.addEventListener("pointerleave", clear);
		window.addEventListener("scroll", clear, true);
		window.addEventListener("resize", clear);
		return () => {
			unbindFrame();
			frame.removeEventListener("load", bindFrame);
			viewport.removeEventListener("pointermove", inspect);
			viewport.removeEventListener("pointerdown", clear);
			viewport.removeEventListener("pointerleave", clear);
			window.removeEventListener("scroll", clear, true);
			window.removeEventListener("resize", clear);
		};
	}, [frameRef, viewportRef, definitionsRef]);

	useEffect(() => {
		const layer = annotationsRef.current;
		if (!autoAnnotate || !layer) return;
		let definitions: WorldDefinitions | undefined;
		const labels = new Map<Element, HTMLDivElement>();
		let animationFrame = 0;
		const update = () => {
			if (definitions !== definitionsRef.current) {
				definitions = definitionsRef.current;
				labels.clear();
				layer.replaceChildren();
				for (const [element, { label }] of definitions) {
					if (!label || !element.matches("[class],[id],[style]")) continue;
					const annotation = document.createElement("div");
					annotation.className = styles.worldAnnotation;
					annotation.textContent = label;
					layer.appendChild(annotation);
					labels.set(element, annotation);
				}
			}
			const placed: { left: number; top: number; right: number; bottom: number }[] = [];
			for (const [element, annotation] of labels) {
				const { left, top, width, height } = element.getBoundingClientRect();
				// A label occupies one line at the element's top-left corner.
				const box = { left, top, right: left + width, bottom: top + 11 };
				const visible = width >= 12 && height >= 12 &&
					element.ownerDocument.defaultView?.getComputedStyle(element).visibility === "visible" &&
					!placed.some((other) => box.left < other.right && box.right > other.left && box.top < other.bottom && box.bottom > other.top);
				annotation.hidden = !visible;
				if (!visible) continue;
				placed.push(box);
				const geometry = `transform:translate(${left}px,${top}px);width:${width}px;height:${height}px`;
				if (annotation.dataset.geometry !== geometry) {
					annotation.style.cssText = geometry;
					annotation.dataset.geometry = geometry;
				}
			}
			animationFrame = requestAnimationFrame(update);
		};
		update();
		return () => cancelAnimationFrame(animationFrame);
	}, [autoAnnotate, definitionsRef]);

	return (
		<>
			{autoAnnotate && <div ref={annotationsRef} className={styles.worldAnnotations} aria-hidden="true" />}
			{hover && createPortal(
				<pre className={styles.worldMarkupTooltip} role="tooltip" aria-label="Element HTML" style={{
					left: `clamp(8px, ${hover.x + 12}px, max(8px, calc(100vw - 24rem - 8px)))`,
					top: hover.above ? undefined : hover.y + 12,
					bottom: hover.above ? window.innerHeight - hover.y + 12 : undefined,
				}}>
					<code><HighlightedHtml html={formatted?.source === hover.html ? formatted.html : hover.html} /></code>
				</pre>,
				document.body,
			)}
		</>
	);
}

import type { RevealApi, RevealPlugin } from "reveal.js";

const fenceAttributePrefix = "markdown-attributes-";
const explicitFenceIndices = new WeakSet<Element>();

type Attribute = { name: string; value: string; target?: string };

function parseAttributes(source: string): Attribute[] | null {
	const attributes: Attribute[] = [];
	const token =
		/\s*(?:(?!xlink:)([a-z][\w-]*):)?(?:\.([\w-]+)|([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')|([\w-]+))/giy;
	let position = 0;
	let wrapping = false;
	while (position < source.length) {
		if (!source.slice(position).trim()) break;
		token.lastIndex = position;
		const match = token.exec(source);
		if (!match) return null;
		const prefix = match[1]?.toLowerCase();
		if (prefix === "wrap") wrapping = true;
		const target = prefix ?? (wrapping ? "wrap" : undefined);
		if (
			target &&
			["script", "style", "iframe", "object", "embed", "link", "meta"].includes(
				target,
			)
		)
			return null;
		if (match[2]) {
			attributes.push({ name: "class", value: match[2], target });
		} else if (match[6]) {
			if (
				!/\s/.test(match[0][0]) ||
				!attributes.some(
					(attribute) =>
						attribute.name === "class" && attribute.target === target,
				)
			)
				return null;
			attributes.push({ name: "class", value: match[6], target });
		} else {
			const name = match[3].toLowerCase();
			const value = match[4] ?? match[5];
			if (
				!/^[a-z_:][\w:.-]*$/i.test(name) ||
				/^on/i.test(name) ||
				name === "srcdoc" ||
				(["href", "src", "xlink:href", "action", "formaction"].includes(
					name,
				) &&
					/^javascript:/i.test(value.replace(/[\u0000-\u0020]/g, "")))
			)
				return null;
			attributes.push({ name, value, target });
		}
		position = token.lastIndex;
	}
	return attributes.length ? attributes : null;
}

function parseAttributeGroups(source: string): Attribute[] | null {
	const attributes: Attribute[] = [];
	for (const match of source.matchAll(/\{([^{}\r\n]+)\}/g)) {
		const group = parseAttributes(match[1]);
		if (!group) return null;
		attributes.push(...group);
	}
	return attributes.length ? attributes : null;
}

// Reveal's renderers place the complete fence info string in a class attribute.
export function prepareMarkdownCodeAttributes(token: {
	type: string;
	lang?: string;
}) {
	if (token.type !== "code" || !token.lang) return;
	const match = token.lang.match(/(?:^|\s+)\{([^{}\r\n]+)\}\s*$/);
	if (!match || !parseAttributes(match[1])) return;
	token.lang = `${token.lang.slice(0, match.index)} ${fenceAttributePrefix}${encodeURIComponent(match[1])}`;
}

function applyAttributes(
	element: Element,
	attributes: Attribute[],
	wrappers: Map<Element, HTMLSpanElement>,
): boolean {
	const targets = attributes.map((attribute) =>
		attribute.target && attribute.target !== "wrap"
			? Array.from(element.querySelectorAll(attribute.target))
			: attribute.target === "wrap"
				? []
				: [element],
	);
	const missing = attributes.findIndex(
		(attribute, index) =>
			attribute.target && attribute.target !== "wrap" && !targets[index].length,
	);
	if (missing !== -1) {
		console.warn(
			`Markdown attributes: no descendant matches "${attributes[missing].target}".`,
		);
		return false;
	}
	for (const [index, { name, value }] of attributes.entries()) {
		let elements = targets[index];
		if (attributes[index].target === "wrap") {
			let wrapper = wrappers.get(element);
			if (!wrapper) {
				wrapper = element.ownerDocument.createElement("span");
				wrapper.style.display = "block";
				wrappers.set(element, wrapper);
			}
			elements = [wrapper];
		}
		for (const target of elements) {
			if (name === "class") {
				for (const className of value.split(/\s+/).filter(Boolean)) {
					target.classList.add(className);
				}
			} else {
				target.setAttribute(name, value);
			}
		}
	}
	return true;
}

function applyFenceAttributes(
	pre: Element,
	attributes: Attribute[],
	wrappers: Map<Element, HTMLSpanElement>,
): boolean {
	if (!applyAttributes(pre, attributes, wrappers)) return false;
	if (
		attributes.some(
			(attribute) =>
				!attribute.target && attribute.name === "data-fragment-index",
		)
	)
		explicitFenceIndices.add(pre);
	return true;
}

export const MarkdownAttributes: RevealPlugin = {
	id: "markdown-attributes",
	init(deck: RevealApi) {
		const root = deck.getRevealElement();
		if (!root) return;
		const wrappers = new Map<Element, HTMLSpanElement>();

		root.querySelectorAll("section pre > code").forEach((code) => {
			const pre = code.parentElement;
			if (!pre) return;

			// Reveal's Markdown comment syntax attaches these to the surrounding pre.
			const index = pre.getAttribute("data-fragment-index");
			if (
				index != null &&
				code.hasAttribute("data-line-numbers") &&
				!explicitFenceIndices.has(pre)
			) {
				if (!code.hasAttribute("data-fragment-index"))
					code.setAttribute("data-fragment-index", index);
				if (!pre.classList.contains("fragment"))
					pre.removeAttribute("data-fragment-index");
			}

			for (const className of Array.from(code.classList)) {
				if (!className.startsWith(fenceAttributePrefix)) continue;
				let source: string;
				try {
					source = decodeURIComponent(
						className.slice(fenceAttributePrefix.length),
					);
				} catch {
					continue;
				}
				const attributes = parseAttributes(source);
				if (!attributes) continue;
				if (applyFenceAttributes(pre, attributes, wrappers))
					code.classList.remove(className);
			}
		});

		root
			.querySelectorAll(
				"section p, section li, section h1, section h2, section h3, section h4, section h5, section h6, section blockquote",
			)
			.forEach((element) => {
				if (element.closest("pre, code")) return;
				const pre = element.previousElementSibling;
				const first = element.firstChild;
				if (
					element.tagName === "P" &&
					pre?.tagName === "PRE" &&
					pre.querySelector(":scope > code") &&
					first?.nodeType === Node.TEXT_NODE
				) {
					const text = first.textContent ?? "";
					const match = text.match(
						/^\s*((?:\{[^{}\r\n]+\}[ \t]*(?:\r?\n|$))+)/,
					);
					if (match) {
						const attributes = parseAttributeGroups(match[1]);
						if (!attributes || !applyFenceAttributes(pre, attributes, wrappers))
							return;
						first.textContent = text.slice(match[0].length);
						if (!first.textContent.trim() && element.childNodes.length === 1) {
							element.remove();
							return;
						}
					}
				}
				const node = element.lastChild;
				if (!node || node.nodeType !== Node.TEXT_NODE) return;
				const text = node.textContent ?? "";
				const match = text.match(
					/(?:^|\s+)(\{[^{}\r\n]+\}(?:[ \t]*\r?\n[ \t]*\{[^{}\r\n]+\})*)\s*$/,
				);
				if (!match) return;
				const attributes = parseAttributeGroups(match[1]);
				if (!attributes) return;
				const parent = element.parentElement;
				const target =
					element.tagName === "P" &&
					parent?.lastElementChild === element &&
					(parent.tagName === "LI" ||
						(parent.tagName === "BLOCKQUOTE" && match[0].includes("\n")))
						? parent
						: element;
				if (applyAttributes(target, attributes, wrappers))
					node.textContent = text.slice(0, match.index);
			});
		for (const [element, wrapper] of wrappers) {
			element.before(wrapper);
			wrapper.append(element);
		}
	},
};

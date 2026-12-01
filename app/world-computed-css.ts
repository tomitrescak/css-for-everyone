/** The third item is true when the author wrote the property and its value is not the CSS default. */
export type CssDeclaration = [property: string, value: string, authored?: boolean];

const SYSTEM_SHEET_IDS = new Set(["runner-system-css", "runner-level-system-css"]);

export function readSetComputedStyles(element: Element): CssDeclaration[] {
	const document = element.ownerDocument;
	const view = document.defaultView;
	if (!view) return [];

	const properties = new Set<string>();
	const authoredProperties = new Set<string>();
	let authoredSheet = true;
	const visitSheet = (sheet: CSSStyleSheet) => {
		if (sheet.disabled || !view.matchMedia(sheet.media.mediaText || "all").matches) return;
		let rules: CSSRuleList;
		try {
			rules = sheet.cssRules;
		} catch (error) {
			// Cross-origin stylesheets are opaque to the CSSOM.
			if (error instanceof view.DOMException && error.name === "SecurityError") return;
			throw error;
		}
		visitRules(rules);
	};
	const visitRules = (rules: CSSRuleList) => {
		for (const rule of Array.from(rules)) {
			if (rule instanceof view.CSSStyleRule) {
				if (element.matches(rule.selectorText)) {
					for (const property of Array.from(rule.style)) {
						properties.add(property);
						if (authoredSheet) authoredProperties.add(property);
					}
				}
			} else if (rule instanceof view.CSSMediaRule) {
				if (view.matchMedia(rule.conditionText).matches) visitRules(rule.cssRules);
			} else if (rule instanceof view.CSSSupportsRule) {
				if (view.CSS.supports(rule.conditionText)) visitRules(rule.cssRules);
			} else if (view.CSSLayerBlockRule && rule instanceof view.CSSLayerBlockRule) {
				visitRules(rule.cssRules);
			} else if (rule instanceof view.CSSImportRule && rule.styleSheet) {
				if (view.matchMedia(rule.media.mediaText || "all").matches
					&& (!rule.supportsText || view.CSS.supports(rule.supportsText))) visitSheet(rule.styleSheet);
			}
		}
	};

	for (const sheet of Array.from(document.styleSheets)) {
		const owner = sheet.ownerNode;
		if (owner instanceof view.Element && owner.hasAttribute("data-admin-world-hooks")) continue;
		authoredSheet = !(owner instanceof view.Element && SYSTEM_SHEET_IDS.has(owner.id));
		visitSheet(sheet);
	}
	if (element instanceof view.HTMLElement || element instanceof view.SVGElement) {
		for (const property of Array.from(element.style)) {
			properties.add(property);
			authoredProperties.add(property);
		}
	}

	// A display:none ancestor keeps the probe unrendered, so it reports initial computed values.
	const host = document.createElement("div");
	host.style.display = "none";
	const probe = document.createElement(element.localName);
	probe.style.setProperty("all", "initial");
	host.append(probe);
	document.body.append(host);
	const initial = view.getComputedStyle(probe);
	const computed = view.getComputedStyle(element);
	try {
		return collapseSideDeclarations(Array.from(properties).sort().flatMap((property): CssDeclaration[] => {
			const value = computed.getPropertyValue(property).trim();
			if (!value) return [];
			const authored = authoredProperties.has(property) && value !== initial.getPropertyValue(property).trim();
			return [[property, value, authored]];
		}));
	} finally {
		host.remove();
	}
}

const SIDE_FAMILIES: [name: string, longhands: string[]][] = [
	["margin", ["margin-top", "margin-right", "margin-bottom", "margin-left"]],
	["padding", ["padding-top", "padding-right", "padding-bottom", "padding-left"]],
	["border-width", ["border-top-width", "border-right-width", "border-bottom-width", "border-left-width"]],
	["border-style", ["border-top-style", "border-right-style", "border-bottom-style", "border-left-style"]],
	["border-color", ["border-top-color", "border-right-color", "border-bottom-color", "border-left-color"]],
	["border-radius", ["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius"]],
	["inset", ["top", "right", "bottom", "left"]],
];

/** Replaces four identical side longhands with their shorthand, and equal border parts with `border`. */
export function collapseSideDeclarations(declarations: CssDeclaration[]): CssDeclaration[] {
	let result = declarations;
	for (const [name, longhands] of SIDE_FAMILIES) {
		const found = longhands.map((longhand) => result.find(([property]) => property === longhand));
		if (found.some((entry) => !entry) || new Set(found.map((entry) => entry![1])).size !== 1) continue;
		const merged: CssDeclaration = [name, found[0]![1], found.some((entry) => entry![2])];
		const first = result.findIndex(([property]) => longhands.includes(property));
		result = result.filter(([property]) => !longhands.includes(property));
		result.splice(first, 0, merged);
	}
	const parts = ["border-width", "border-style", "border-color"].map((name) => result.find(([property]) => property === name));
	if (parts.every(Boolean)) {
		const merged: CssDeclaration = ["border", parts.map((entry) => entry![1]).join(" "), parts.some((entry) => entry![2])];
		const first = result.findIndex(([property]) => property === "border-width");
		result = result.filter(([property]) => !["border-width", "border-style", "border-color"].includes(property));
		result.splice(first, 0, merged);
	}
	return result;
}

export function inspectedSelector(tag: string, id: string, classes: string) {
	return id
		? `#${CSS.escape(id)}`
		: tag + classes.trim().split(/\s+/).filter(Boolean).map((name) => `.${CSS.escape(name)}`).join("");
}

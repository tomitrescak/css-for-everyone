import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("keeps the authored route simple and exposes a keyboard-focusable switch", () => {
	const switchButton = container.querySelector<HTMLButtonElement>(".switch");
	const spikes = Array.from(
		container.querySelectorAll<HTMLElement>(".trap .spike"),
	);
	assert.equal(Boolean(switchButton), true);
	assert.equal(spikes.length, 2);
	assert.equal(container.querySelector(".teleport"), null);
	assert.equal(switchButton?.type, "button");
	assert.equal(Boolean(switchButton?.getAttribute("aria-label")), true);

	const view = switchButton!.ownerDocument.defaultView!;
	for (const spike of spikes) {
		const style = view.getComputedStyle(spike);
		assert.equal(style.display, "block");
		assert.equal(style.borderTopStyle, "solid");
	}
});

it("retracts both spikes on hover or focus and keeps a visible focus ring", () => {
	const switchButton = container.querySelector<HTMLButtonElement>(".switch");
	const spikes = Array.from(
		container.querySelectorAll<HTMLElement>(".trap .spike"),
	);
	const view = switchButton!.ownerDocument.defaultView!;
	const rules = Array.from(switchButton!.ownerDocument.styleSheets).flatMap(
		(sheet) => {
			try {
				return Array.from(sheet.cssRules);
			} catch {
				return [];
			}
		},
	);
	const selectors = rules
		.map((rule) => ("selectorText" in rule ? rule.selectorText : ""))
		.join(" ");

	assert.equal(selectors.includes(".switch:hover ~ .trap .spike"), true);
	assert.equal(selectors.includes(".switch:focus ~ .trap .spike"), true);
	switchButton!.focus();
	assert.equal(view.getComputedStyle(switchButton!).outlineStyle, "solid");
	assert.equal(
		parseFloat(view.getComputedStyle(switchButton!).outlineWidth) >= 3,
		true,
	);

	for (const spike of spikes) {
		assert.equal(view.getComputedStyle(spike).display, "none");
	}
});

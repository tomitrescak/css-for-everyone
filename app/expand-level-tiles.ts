const ASSET_BASE = "/tiles";
const EXPANDABLE_TILE_TYPES = new Set([
	"gem",
	"heart",
	"health",
	"spike",
	"spikes",
]);

/** HTML ignores the self-closing slash on divs, so normalize tile shorthands
 * before parsing markup or the next tile can be mistaken for a child. */
export function normalizeSelfClosingTileShorthand(markup: string) {
	return markup.replace(/<div\b[^>]*?\/>/gi, (tag) => {
		const classAttribute = tag.match(/\bclass\s*=\s*(["'])(.*?)\1/i);
		if (!classAttribute) return tag;
		const classes = classAttribute[2].split(/\s+/);
		const isTile = classes.includes("gem") || (
			classes.includes("tile") &&
			classes.some((className) => EXPANDABLE_TILE_TYPES.has(className))
		);
		const isEndpointGround = /\bid\s*=\s*(["'])(?:start|portal)\1/i.test(tag) &&
			classes.some((className) => ["block", "platform", "ground"].includes(className));
		if (!isTile && !isEndpointGround) return tag;
		return `${tag.replace(/\s*\/>$/, ">")}</div>`;
	});
}

/**
 * Expand empty composite tile shorthands inside the rendered level document.
 * A tile label can decorate shorthand without replacing its generated parts.
 */
export function expandLevelTiles(root: ParentNode) {
	root.querySelectorAll<HTMLElement>(
		".gem:not(img, input, area, base, br, col, embed, hr, link, meta, param, source, track, wbr)",
	).forEach((gem) => {
		if (gem.querySelector(":scope > .tile-art")) return;
		const isEmptyTile = gem.classList.contains("tile") &&
			!gem.classList.contains("block") &&
			!Array.from(gem.childNodes).some((node) =>
				node.nodeType === 1
					? !(node as Element).matches(".tile-label")
					: node.nodeType === 3 && node.textContent?.trim(),
			);
		if (isEmptyTile) return;
		gem.dataset.runnerGemOverlay = "true";
		gem.insertAdjacentHTML(
			"afterbegin",
			`<div class="tile-art"><img class="pickup" src="${ASSET_BASE}/gem.png" alt="Gem" /></div>`,
		);
	});

	root.querySelectorAll<HTMLElement>(".tile").forEach((tile) => {
		if (tile.dataset.runnerGemOverlay) return;
		if (
			Array.from(tile.childNodes).some((node) =>
				node.nodeType === 1
					? !(node as Element).matches(".tile-label")
					: node.nodeType === 3 && node.textContent?.trim(),
			)
		)
			return;

		if (tile.classList.contains("gem")) {
			tile.classList.add("trigger");
			tile.insertAdjacentHTML(
				"afterbegin",
				`<div class="tile-art"><img class="pickup" src="${ASSET_BASE}/gem.png" alt="Gem" /></div><div class="block m ground"></div>`,
			);
			return;
		}

		if (tile.classList.contains("heart") || tile.classList.contains("health")) {
			tile.classList.add("health", "trigger");
			tile.insertAdjacentHTML(
				"afterbegin",
				'<div class="tile-art"><span class="heart-icon" aria-label="Heart">♥</span></div><div class="block m ground"></div>',
			);
			return;
		}

		if (tile.classList.contains("spike") || tile.classList.contains("spikes")) {
			tile.insertAdjacentHTML(
				"afterbegin",
				'<div class="spike trigger"></div>',
			);
		}
	});

	// A pseudo-element can't collide, so each .spikes block gets an invisible hit box
	// that the engine resizes to the spikes' current (raised or lowered) position.
	root
		.querySelectorAll<HTMLElement>(".block.spikes")
		.forEach((block) => {
			if (block.querySelector(":scope > .spike-hitbox")) return;
			block.insertAdjacentHTML(
				"beforeend",
				'<div class="spike trigger spike-hitbox" aria-hidden="true"></div>',
			);
		});
}

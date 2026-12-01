export type GameObject = {
	element: HTMLElement;
	id: string;
	label: string;
	tags: Set<string>;
	left: number;
	top: number;
	right: number;
	bottom: number;
	borders: Record<BorderSide, { style: string; width: number }>;
	edges: Record<BorderSide, BorderEdge>;
	backgroundColor: string;
	parameters: Record<string, GameObjectParameter>;
};

export type Rect = { left: number; top: number; right: number; bottom: number };
export const START_GROUND_SELECTOR = "#start:is(.block, .platform, .ground)";
export const PORTAL_GROUND_SELECTOR = "#portal:is(.block, .platform, .ground)";
export type BorderSide = "top" | "right" | "bottom" | "left";
export type Point = { x: number; y: number };
export type BorderEdge = { start: Point; end: Point };
export type GameObjectParameter = number | string | boolean;
export type GameObjectParameterDefinition = {
	default?: GameObjectParameter;
	dataAttribute?: string;
	presets?: Record<string, GameObjectParameter>;
};
export type GameObjectsConfig = {
	gameobjects: Record<
		string,
		{ parameters?: Record<string, GameObjectParameterDefinition> }
	>;
};

export function hasTag(object: GameObject, ...tags: string[]) {
	return tags.some((tag) => object.tags.has(tag));
}

export function boxesOverlap(a: Rect, b: Rect) {
	return (
		a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom
	);
}

const SPIKE_EDGE_INSET = 5;
// Nearly lowered spikes are only a sliver and no longer hurt.
const SPIKE_MIN_VISIBLE_HEIGHT = 6;

export function spikeBoxesOverlap(player: Rect, spike: Rect) {
	const hitbox = {
		...spike,
		left: spike.left + SPIKE_EDGE_INSET,
		right: spike.right - SPIKE_EDGE_INSET,
	};
	return hitbox.right > hitbox.left && boxesOverlap(player, hitbox);
}

export function remainingLivesAfterHazard(
	lives: number,
	damage: number,
	lethal: boolean,
) {
	return Math.max(0, lives - (lethal ? Math.max(lives, damage) : damage));
}

export function pickupBoxesOverlap(player: Rect, object: GameObject) {
	const art = object.element.querySelector<HTMLElement>(
		":scope > .tile-art .pickup",
	);
	if (!art) return boxesOverlap(player, object);
	const elementRect = object.element.getBoundingClientRect();
	const artRect = art.getBoundingClientRect();
	return boxesOverlap(player, {
		left: object.left + artRect.left - elementRect.left,
		top: object.top + artRect.top - elementRect.top,
		right: object.left + artRect.right - elementRect.left,
		bottom: object.top + artRect.bottom - elementRect.top,
	});
}

export function playerReachedTileMidpoint(
	object: GameObject,
	playerLeft: number,
	playerWidth: number,
	direction: 1 | -1,
) {
	const playerCenter = playerLeft + playerWidth / 2;
	const tileCenter = (object.left + object.right) / 2;
	return direction === 1
		? playerCenter >= tileCenter
		: playerCenter <= tileCenter;
}

export function playerReachedPortalGround(
	object: Pick<Rect, "left" | "right">,
	playerCenterX: number,
	solidBorderContact: boolean,
) {
	const center = (object.left + object.right) / 2;
	return (
		solidBorderContact &&
		playerCenterX > center - 15 &&
		playerCenterX < center + 15
	);
}

export function hasSolidBorder(object: GameObject) {
	return (Object.keys(object.borders) as BorderSide[]).some((side) =>
		isSolidBorder(object, side),
	);
}

export function isSolidBorder(object: GameObject, side: BorderSide) {
	const border = object.borders[side];
	const solid = border.style === "solid" && border.width > 0;
	// Ground tiles keep their walkable top edge when dotted or dashed borders
	// are used as motion modifiers.
	const markedGround =
		object.tags.has("ground") &&
		side === "top" &&
		["dotted", "dashed"].includes(border.style) &&
		border.width > 0;
	return solid || markedGround;
}

export function findTeleportDestination(
	start: GameObject,
	objects: GameObject[],
) {
	if (!start.tags.has("teleport") || !start.tags.has("start")) return null;
	const colorKey = (object: GameObject) => {
		const token = object.parameters.color;
		if (typeof token === "string" && token.trim())
			return "token:" + token.trim().toLowerCase();
		const background = object.backgroundColor.trim().toLowerCase();
		if (
			!background ||
			background === "transparent" ||
			/,\s*0(?:\.0+)?\s*\)$/.test(background)
		)
			return null;
		return "background:" + background;
	};
	const startColor = colorKey(start);
	if (!startColor) return null;
	const matchingEnds = objects.filter(
		(object) =>
			object.tags.has("teleport") &&
			object.tags.has("end") &&
			colorKey(object) === startColor,
	);
	return matchingEnds.length === 1 ? matchingEnds[0] : null;
}

export type TeleportPhysics = {
	x: number;
	y: number;
	vy: number;
	direction: 1 | -1;
	grounded: boolean;
	launched: boolean;
	speedScale: number;
	stairHop?: { startOffset: number; elapsed: number };
};

export function canTeleportTo(destination: GameObject) {
	return destination.tags.has("ground") && isSolidBorder(destination, "top");
}

export function teleportPlayerTo(
	physics: TeleportPhysics,
	destination: GameObject,
	playerWidth: number,
	playerHeight: number,
) {
	if (!canTeleportTo(destination)) return false;
	const destinationWidth = destination.right - destination.left;
	physics.x =
		destination.left + Math.max(0, (destinationWidth - playerWidth) / 2);
	physics.y = destination.top - playerHeight;
	physics.vy = 0;
	physics.grounded = true;
	physics.launched = false;
	physics.stairHop = undefined;
	return true;
}

export function edgeYAtX(edge: BorderEdge, x: number): number | null {
	const dx = edge.end.x - edge.start.x;
	if (Math.abs(dx) < 0.001) return null;
	const ratio = (x - edge.start.x) / dx;
	if (ratio < -0.001 || ratio > 1.001) return null;
	return (
		edge.start.y + (edge.end.y - edge.start.y) * Math.max(0, Math.min(1, ratio))
	);
}

export function edgeXAtY(edge: BorderEdge, y: number): number | null {
	const dy = edge.end.y - edge.start.y;
	if (Math.abs(dy) < 0.001) return null;
	const ratio = (y - edge.start.y) / dy;
	if (ratio < -0.001 || ratio > 1.001) return null;
	return (
		edge.start.x + (edge.end.x - edge.start.x) * Math.max(0, Math.min(1, ratio))
	);
}

export function getStepSurface(
	object: GameObject,
	footY: number,
	x: number,
): number | null {
	if (!isSolidBorder(object, "top")) return null;
	const edge = object.edges.top;
	const sampleX = Math.max(
		Math.min(edge.start.x, edge.end.x),
		Math.min(Math.max(edge.start.x, edge.end.x), x),
	);
	const top = edgeYAtX(edge, sampleX);
	if (top === null) return null;
	const rise = footY - top;
	return rise > 0 && rise <= 20 ? top : null;
}

export const STAIR_HOP_SECONDS = 0.19;

export function getStairHopOffset(startOffset: number, elapsed: number) {
	if (elapsed >= STAIR_HOP_SECONDS) return 0;
	const progress = Math.max(0, elapsed / STAIR_HOP_SECONDS);
	const remaining = 1 - progress;
	// The final control point is at floor height, so the descent eases into contact.
	return remaining ** 2 * (remaining * startOffset - 30 * progress);
}

export function borderTouchesRect(
	object: GameObject,
	side: BorderSide,
	rect: Rect,
	tolerance = 2,
) {
	const edge = object.edges[side];
	const minX = Math.min(edge.start.x, edge.end.x) - tolerance;
	const maxX = Math.max(edge.start.x, edge.end.x) + tolerance;
	const minY = Math.min(edge.start.y, edge.end.y) - tolerance;
	const maxY = Math.max(edge.start.y, edge.end.y) + tolerance;
	if (
		maxX < rect.left ||
		minX > rect.right ||
		maxY < rect.top ||
		minY > rect.bottom
	)
		return false;
	const corners: Point[] = [
		{ x: rect.left, y: rect.top },
		{ x: rect.right, y: rect.top },
		{ x: rect.right, y: rect.bottom },
		{ x: rect.left, y: rect.bottom },
	];
	const cross = (a: Point, b: Point, c: Point) =>
		(b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
	const pointOnSegment = (point: Point, a: Point, b: Point) =>
		Math.abs(cross(a, b, point)) <=
			tolerance * Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)) &&
		point.x >= Math.min(a.x, b.x) - tolerance &&
		point.x <= Math.max(a.x, b.x) + tolerance &&
		point.y >= Math.min(a.y, b.y) - tolerance &&
		point.y <= Math.max(a.y, b.y) + tolerance;
	const segmentsIntersect = (a: Point, b: Point, c: Point, d: Point) => {
		const abC = cross(a, b, c),
			abD = cross(a, b, d),
			cdA = cross(c, d, a),
			cdB = cross(c, d, b);
		if (
			abC > tolerance !== abD > tolerance &&
			cdA > tolerance !== cdB > tolerance
		)
			return true;
		return (
			pointOnSegment(a, c, d) ||
			pointOnSegment(b, c, d) ||
			pointOnSegment(c, a, b) ||
			pointOnSegment(d, a, b)
		);
	};
	if (corners.some((corner) => pointOnSegment(corner, edge.start, edge.end)))
		return true;
	return corners.some((corner, index) =>
		segmentsIntersect(
			edge.start,
			edge.end,
			corner,
			corners[(index + 1) % corners.length],
		),
	);
}

function elementQuad(
	element: HTMLElement,
	rect: DOMRect,
	computed: CSSStyleDeclaration,
): [Point, Point, Point, Point] {
	type Quad = { p1: Point; p2: Point; p3: Point; p4: Point };
	const quadded = element as HTMLElement & {
		getBoxQuads?: (options?: { box?: string }) => Quad[];
	};
	const quad = quadded.getBoxQuads?.({ box: "border" })?.[0];
	if (quad) return [quad.p1, quad.p2, quad.p3, quad.p4];

	const view = element.ownerDocument.defaultView;
	const Matrix = view?.DOMMatrix;
	if (!Matrix)
		return [
			{ x: rect.left, y: rect.top },
			{ x: rect.right, y: rect.top },
			{ x: rect.right, y: rect.bottom },
			{ x: rect.left, y: rect.bottom },
		];
	const width = element.offsetWidth || rect.width;
	const height = element.offsetHeight || rect.height;
	let matrix = new Matrix();
	for (
		let ancestor: HTMLElement | null = element;
		ancestor;
		ancestor = ancestor.parentElement
	) {
		const style = view.getComputedStyle(ancestor);
		const transform =
			style.transform === "none" ? new Matrix() : new Matrix(style.transform);
		const rotateText =
			style.rotate && style.rotate !== "none" ? style.rotate : "0deg";
		const rotateValue = Number.parseFloat(rotateText);
		const angle = rotateText.includes("rad")
			? (rotateValue * 180) / Math.PI
			: rotateValue;
		const rotation = new Matrix().rotate(angle);
		const scaleParts =
			style.scale && style.scale !== "none"
				? style.scale.split(/\s+/).map(Number)
				: [1, 1];
		const scale = new Matrix().scale(
			scaleParts[0] || 1,
			scaleParts[1] ?? scaleParts[0] ?? 1,
		);
		matrix = rotation.multiply(scale).multiply(transform).multiply(matrix);
		if (ancestor === element.ownerDocument.documentElement) break;
	}
	const origin = computed.transformOrigin
		.split(/\s+/)
		.map((part, index) =>
			part.endsWith("%")
				? (Number.parseFloat(part) / 100) * (index === 0 ? width : height)
				: Number.parseFloat(part) || 0,
		);
	const originX = origin[0] ?? width / 2,
		originY = origin[1] ?? height / 2;
	const local: Point[] = [
		{ x: 0, y: 0 },
		{ x: width, y: 0 },
		{ x: width, y: height },
		{ x: 0, y: height },
	];
	const transformed = local.map((point) => {
		const x = point.x - originX,
			y = point.y - originY;
		return { x: matrix.a * x + matrix.c * y, y: matrix.b * x + matrix.d * y };
	});
	const minX = Math.min(...transformed.map((point) => point.x));
	const minY = Math.min(...transformed.map((point) => point.y));
	return transformed.map((point) => ({
		x: rect.left + point.x - minX,
		y: rect.top + point.y - minY,
	})) as [Point, Point, Point, Point];
}

export function isRedBackground(object: GameObject) {
	const channels = object.backgroundColor.match(/[\d.]+/g)?.map(Number);
	return (
		!!channels &&
		channels.length >= 3 &&
		channels[0] >= 200 &&
		channels[1] <= 80 &&
		channels[2] <= 80
	);
}

function toDataAttribute(parameterName: string) {
	return `data-${parameterName.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}

function parseParameter(
	value: string,
	fallback?: GameObjectParameter,
): GameObjectParameter {
	if (typeof fallback === "number") {
		const numeric = Number.parseFloat(value);
		return Number.isFinite(numeric) ? numeric : fallback;
	}
	if (typeof fallback === "boolean") return value === "true" || value === "1";
	return value;
}

// Admin preview marks blocks with admin* classes; they are not part of the learner's markup.
function gameObjectLabel(element: HTMLElement) {
	if (element.id) return `#${element.id}`;
	const classes = Array.from(element.classList).filter(
		(className) => !/^admin[A-Z]/.test(className),
	);
	return [element.tagName.toLowerCase(), ...classes].join(".");
}

// Visible part of the host's ::before spikes, in viewport coordinates. Null when
// the spikes are fully lowered or absent.
function spikePseudoRect(host: HTMLElement, hostRect: DOMRect): Rect | null {
	const view = host.ownerDocument.defaultView;
	const pseudo = view?.getComputedStyle(host, "::before");
	const hostStyle = view?.getComputedStyle(host);
	if (
		!view ||
		!pseudo ||
		!hostStyle ||
		pseudo.content === "none" ||
		pseudo.display === "none" ||
		pseudo.visibility === "hidden"
	)
		return null;
	const px = (value: string) => Number.parseFloat(value) || 0;
	const width = px(pseudo.width);
	const height = px(pseudo.height);
	const left = hostRect.left + px(hostStyle.borderLeftWidth) + px(pseudo.left);
	const baseTop = hostRect.top + px(hostStyle.borderTopWidth) + px(pseudo.top);
	const offset =
		pseudo.transform === "none"
			? 0
			: new view.DOMMatrixReadOnly(pseudo.transform).m42;
	const top = baseTop + offset;
	// Lowered spikes sink into the block, so only the part above its base counts.
	const bottom = Math.min(baseTop + height + offset, baseTop + height);
	if (width <= 0 || bottom - top < SPIKE_MIN_VISIBLE_HEIGHT) return null;
	return { left, top, right: left + width, bottom };
}

export function readGameObjects(
	root: HTMLElement,
	config?: GameObjectsConfig,
): GameObject[] {
	const rootRect = root.getBoundingClientRect();
	const view = root.ownerDocument.defaultView;
	const elements = [
		...(root.hasAttribute("class") ? [root] : []),
		...Array.from(root.querySelectorAll<HTMLElement>("[class]")),
	];
	return elements.flatMap((element, index) => {
		const isPortalGround = element.matches(PORTAL_GROUND_SELECTOR);
		const tags = new Set(element.classList);
		if (isPortalGround) tags.add("portal");
		const elementRect = element.getBoundingClientRect();
		if (elementRect.width <= 0 || elementRect.height <= 0) return [];
		const spikeHost =
			element.matches(".spike-hitbox") && element.parentElement?.matches(".spikes")
				? element.parentElement
				: null;
		let rect: Rect = elementRect;
		if (spikeHost) {
			const spikeRect = spikePseudoRect(spikeHost, spikeHost.getBoundingClientRect());
			if (!spikeRect) return [];
			rect = spikeRect;
		}
		const computed = view?.getComputedStyle(element);
		if (!computed) return [];
		const [p1, p2, p3, p4] = elementQuad(element, rect as DOMRect, computed).map(
			(point) => ({ x: point.x - rootRect.left, y: point.y - rootRect.top }),
		);
		const parameters: Record<string, GameObjectParameter> = {};
		for (const className of tags) {
			const classDefinition = config?.gameobjects[className];
			for (const [name, definition] of Object.entries(
				classDefinition?.parameters ?? {},
			)) {
				const attribute = definition.dataAttribute ?? toDataAttribute(name);
				const attributeValue = (spikeHost ?? element).getAttribute(attribute);
				const preset = Object.entries(definition.presets ?? {}).find(
					([presetClass]) => element.classList.contains(presetClass),
				);
				if (attributeValue !== null)
					parameters[name] = parseParameter(attributeValue, definition.default);
				else if (preset) parameters[name] = preset[1];
				else if (definition.default !== undefined)
					parameters[name] = definition.default;
			}
		}
		return [
			{
				element,
				id: element.id || `gameobject-${index}`,
				label: gameObjectLabel(spikeHost ?? element),
				tags,
				left: rect.left - rootRect.left,
				top: rect.top - rootRect.top,
				right: rect.right - rootRect.left,
				bottom: rect.bottom - rootRect.top,
				borders: Object.fromEntries(
					(["top", "right", "bottom", "left"] as BorderSide[]).map((side) => [
						side,
						{
							style:
								computed?.getPropertyValue(`border-${side}-style`) ?? "none",
							width:
								Number.parseFloat(
									computed?.getPropertyValue(`border-${side}-width`) ?? "0",
								) || 0,
						},
					]),
				) as Record<BorderSide, { style: string; width: number }>,
				edges: {
					top: { start: p1, end: p2 },
					right: { start: p2, end: p3 },
					bottom: { start: p4, end: p3 },
					left: { start: p1, end: p4 },
				},
				backgroundColor: computed?.backgroundColor ?? "transparent",
				parameters,
			},
		];
	});
}

export function isBrownTile(object: GameObject) {
	const color = object.backgroundColor.match(/\d+/g)?.map(Number);
	return (
		!!color &&
		color.length >= 3 &&
		color[0] >= 75 &&
		color[0] <= 190 &&
		color[1] >= 35 &&
		color[1] <= 140 &&
		color[2] <= 100
	);
}

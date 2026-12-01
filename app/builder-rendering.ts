import type { LevelCodeVersion } from "./level-types";
import { versionCssContent, versionMarkupSource, type ContentVersion } from "./content-version";

export type BuilderViewportSize = { width: number; height: number };
export type BuilderPoint = { x: number; y: number };

export function builderPreviewPoint(x: number, y: number, viewport: BuilderViewportSize): BuilderPoint {
  return { x: Math.max(0, Math.min(viewport.width, x)), y: Math.max(0, Math.min(viewport.height, y)) };
}

export function builderSnapPoint(point: BuilderPoint, gridSize: number, viewport: BuilderViewportSize): BuilderPoint {
  if (gridSize <= 0) return point;
  const snap = (value: number, max: number) => Math.max(0, Math.min(max, Math.round(value / gridSize) * gridSize));
  return { x: snap(point.x, viewport.width), y: snap(point.y, viewport.height) };
}

export type BuilderRect = { x: number; y: number; width: number; height: number };
export type BuilderEdges = { top: number; right: number; bottom: number; left: number };

function insetBuilderRect(rect: BuilderRect, edges: BuilderEdges, direction: 1 | -1): BuilderRect {
  const x = rect.x + direction * edges.left;
  const y = rect.y + direction * edges.top;
  return {
    x,
    y,
    width: Math.max(0, rect.width - direction * (edges.left + edges.right)),
    height: Math.max(0, rect.height - direction * (edges.top + edges.bottom)),
  };
}

export function builderBoxModelRings(borderBox: BuilderRect, { margin, border, padding, inline }: { margin: BuilderEdges; border: BuilderEdges; padding: BuilderEdges; inline: boolean }) {
  const positive = (edges: BuilderEdges): BuilderEdges => ({ top: Math.max(0, edges.top), right: Math.max(0, edges.right), bottom: Math.max(0, edges.bottom), left: Math.max(0, edges.left) });
  // Vertical margins do not affect layout for inline, non-replaced elements.
  const marginEdges = positive(inline ? { ...margin, top: 0, bottom: 0 } : margin);
  const paddingBox = insetBuilderRect(borderBox, positive(border), 1);
  return {
    margin: { outer: insetBuilderRect(borderBox, marginEdges, -1), inner: borderBox },
    padding: { outer: paddingBox, inner: insetBuilderRect(paddingBox, positive(padding), 1) },
  };
}

export function builderMarquee(start: BuilderPoint, end: BuilderPoint) {
  return {
    left: Math.min(start.x, end.x),
    top: Math.min(start.y, end.y),
    width: Math.round(Math.abs(end.x - start.x)),
    height: Math.round(Math.abs(end.y - start.y)),
  };
}

export function builderDocument(source: LevelCodeVersion, viewport: BuilderViewportSize, contentVersion?: ContentVersion) {
  const safeCss = versionCssContent(source.css, contentVersion).replace(/<\/style/gi, "<\\/style");
  const safeHtml = versionMarkupSource(source.html, contentVersion);
  // flow-root keeps child margins inside body so they cannot overflow the fixed viewport; scrollbars would shrink the layout width.
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=${viewport.width},initial-scale=1"><style>html,body{width:${viewport.width}px;min-height:${viewport.height}px;margin:0;padding:0}html{scrollbar-width:none}body{display:flow-root;font-family:Arial,sans-serif}*,*:before,*:after{box-sizing:border-box}</style><style>${safeCss}</style></head><body>${safeHtml}</body></html>`;
}

export function builderHoverSelector(selector: string) {
  let result = "";
  let quote = "";
  for (let index = 0; index < selector.length; index += 1) {
    const character = selector[index];
    if (character === "\\" && index + 1 < selector.length) {
      result += character + selector[++index];
    } else if (quote) {
      result += character;
      if (character === quote) quote = "";
    } else if (character === "'" || character === '"') {
      quote = character;
      result += character;
    } else if (selector.startsWith(":hover", index) && !/[\w-]/.test(selector[index + 6] ?? "")) {
      result += ":is(:hover,[data-builder-preview-hover])";
      index += 5;
    } else {
      result += character;
    }
  }
  return result;
}

function hoverPaths(doc: Document) {
  return Array.from(doc.querySelectorAll(":hover"), (element) => {
    const parts: string[] = [];
    for (let current: Element | null = element; current && current !== doc.documentElement; current = current.parentElement) {
      let index = 1;
      for (let previous = current.previousElementSibling; previous; previous = previous.previousElementSibling) {
        if (previous.localName === current.localName) index += 1;
      }
      parts.unshift(`${CSS.escape(current.localName)}:nth-of-type(${index})`);
    }
    return ["html", ...parts].join(" > ");
  });
}

export async function captureBuilderCanvas(doc: Document, viewport: BuilderViewportSize, offset: BuilderPoint = { x: 0, y: 0 }, includeHover = false) {
  if (!doc.documentElement) throw new Error("The design capture frame is unavailable.");
  await doc.fonts?.ready;
  await Promise.all(Array.from(doc.images).map((image) => image.decode().catch(() => undefined)));
  await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  const html2canvas = (await import("html2canvas")).default;
  const hovered = includeHover ? hoverPaths(doc) : [];
  return html2canvas(doc.documentElement, {
    width: viewport.width,
    height: viewport.height,
    windowWidth: viewport.width,
    windowHeight: viewport.height,
    x: offset.x,
    y: offset.y,
    scale: 1,
    useCORS: true,
    backgroundColor: "#ffffff",
    logging: false,
    ...(includeHover ? { onclone: (clone: Document) => {
      for (const path of hovered) clone.querySelector(path)?.setAttribute("data-builder-preview-hover", "");
      const updateRules = (rules: CSSRuleList) => {
        for (const rule of Array.from(rules)) {
          if (rule.type === CSSRule.STYLE_RULE) {
            const style = rule as CSSStyleRule;
            if (style.selectorText.includes(":hover")) style.selectorText = builderHoverSelector(style.selectorText);
          } else if ("cssRules" in rule) {
            updateRules((rule as CSSGroupingRule).cssRules);
          }
        }
      };
      for (const sheet of Array.from(clone.styleSheets)) updateRules(sheet.cssRules);
    } } : {}),
  });
}

export async function captureBuilderImage(source: LevelCodeVersion, viewport: BuilderViewportSize, contentVersion?: ContentVersion) {
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.title = `Builder capture ${viewport.width} by ${viewport.height}`;
  frame.style.cssText = `position:fixed;left:-${viewport.width + 100}px;top:0;width:${viewport.width}px;height:${viewport.height}px;border:0;opacity:0;pointer-events:none;`;
  frame.srcdoc = builderDocument(source, viewport, contentVersion);
  const loaded = new Promise<void>((resolve, reject) => {
    frame.onload = () => resolve();
    frame.onerror = () => reject(new Error("Could not render the design in a capture frame."));
  });
  document.body.appendChild(frame);
  try {
    await loaded;
    const doc = frame.contentDocument;
    if (!doc) throw new Error("The design capture frame is unavailable.");
    const canvas = await captureBuilderCanvas(doc, viewport);
    return canvas.toDataURL("image/png");
  } finally {
    frame.remove();
  }
}

type BuilderPixels = { width: number; height: number; data: Uint8ClampedArray };

async function loadBuilderPixels(src: string): Promise<BuilderPixels> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("A builder comparison image or mask could not be loaded."));
    image.src = src;
  });
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Canvas comparison is unavailable in this browser.");
  context.drawImage(image, 0, 0);
  return { width: canvas.width, height: canvas.height, data: context.getImageData(0, 0, canvas.width, canvas.height).data };
}

function assertMatchingPixels(...images: BuilderPixels[]) {
  const first = images[0];
  if (!first.width || !first.height || images.some((image) =>
    image.width !== first.width || image.height !== first.height || image.data.length !== first.width * first.height * 4
  )) throw new Error("The builder images and mask must have matching, non-empty dimensions.");
}

export function createBuilderMaskPixels(initial: BuilderPixels, solution: BuilderPixels): BuilderPixels {
  assertMatchingPixels(initial, solution);
  const data = new Uint8ClampedArray(initial.data.length);
  let changed = 0;
  for (let index = 0; index < data.length; index += 4) {
    if (initial.data[index] === solution.data[index] && initial.data[index + 1] === solution.data[index + 1]
      && initial.data[index + 2] === solution.data[index + 2] && initial.data[index + 3] === solution.data[index + 3]) continue;
    data[index] = data[index + 1] = data[index + 2] = data[index + 3] = 255;
    changed += 1;
  }
  if (!changed) throw new Error(`The initial and solution designs have no changed pixels at ${initial.width} × ${initial.height}. Change the solution or remove this viewport.`);
  return { width: initial.width, height: initial.height, data };
}

export function scoreBuilderPixels(reference: BuilderPixels, actual: BuilderPixels, mask: BuilderPixels) {
  assertMatchingPixels(reference, actual, mask);
  let difference = 0;
  let count = 0;
  for (let index = 0; index < reference.data.length; index += 4) {
    if (!mask.data[index + 3]) continue;
    count += 1;
    for (let channel = 0; channel < 4; channel += 1) {
      difference += Math.abs(reference.data[index + channel] - actual.data[index + channel]);
    }
  }
  if (!count) throw new Error("The builder reference mask has no changed pixels. Ask the level author to save the level again.");
  return Math.max(0, 100 * (1 - difference / (count * 4 * 255)));
}

export async function createBuilderMask(initial: string, solution: string) {
  const [initialPixels, solutionPixels] = await Promise.all([loadBuilderPixels(initial), loadBuilderPixels(solution)]);
  const mask = createBuilderMaskPixels(initialPixels, solutionPixels);
  const canvas = document.createElement("canvas");
  canvas.width = mask.width;
  canvas.height = mask.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas comparison is unavailable in this browser.");
  const image = context.createImageData(mask.width, mask.height);
  image.data.set(mask.data);
  context.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}

export async function compareBuilderImages(reference: string, actual: string, mask: string) {
  const [referencePixels, actualPixels, maskPixels] = await Promise.all([loadBuilderPixels(reference), loadBuilderPixels(actual), loadBuilderPixels(mask)]);
  return scoreBuilderPixels(referencePixels, actualPixels, maskPixels);
}

export async function createBuilderHeatmap(reference: string, actual: string, mask: string) {
  const [referencePixels, actualPixels, maskPixels] = await Promise.all([loadBuilderPixels(reference), loadBuilderPixels(actual), loadBuilderPixels(mask)]);
  assertMatchingPixels(referencePixels, actualPixels, maskPixels);
  const canvas = document.createElement("canvas");
  canvas.width = referencePixels.width;
  canvas.height = referencePixels.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas comparison is unavailable in this browser.");
  const heat = context.createImageData(canvas.width, canvas.height);
  for (let index = 0; index < referencePixels.data.length; index += 4) {
    if (!maskPixels.data[index + 3]) continue;
    const red = Math.abs(referencePixels.data[index] - actualPixels.data[index]);
    const green = Math.abs(referencePixels.data[index + 1] - actualPixels.data[index + 1]);
    const blue = Math.abs(referencePixels.data[index + 2] - actualPixels.data[index + 2]);
    const alpha = Math.abs(referencePixels.data[index + 3] - actualPixels.data[index + 3]);
    const difference = Math.sqrt((red * red + green * green + blue * blue + alpha * alpha) / 4);
    if (difference < 18) continue;
    heat.data[index] = 255;
    heat.data[index + 1] = Math.max(18, Math.round(104 - difference * 0.22));
    heat.data[index + 2] = 20;
    heat.data[index + 3] = Math.min(235, Math.round(54 + (difference - 18) * 1.7));
  }
  context.putImageData(heat, 0, 0);
  return canvas.toDataURL("image/png");
}

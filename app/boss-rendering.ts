import type { LevelCodeVersion } from "./level-types";
import { versionCssContent, versionMarkupSource, type ContentVersion } from "./content-version";

export type BossViewportSize = { width: number; height: number };

export function bossDocument(source: LevelCodeVersion, viewport: BossViewportSize, contentVersion?: ContentVersion) {
  const safeCss = versionCssContent(source.css, contentVersion).replace(/<\/style/gi, "<\\/style");
  const safeHtml = versionMarkupSource(source.html, contentVersion);
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=${viewport.width},initial-scale=1"><style>html,body{width:${viewport.width}px;min-height:${viewport.height}px;margin:0;padding:0}*,*:before,*:after{box-sizing:border-box}body{font-family:Arial,sans-serif}</style><style>${safeCss}</style></head><body>${safeHtml}</body></html>`;
}

export async function captureBossImage(source: LevelCodeVersion, viewport: BossViewportSize, contentVersion?: ContentVersion) {
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.title = `Builder capture ${viewport.width} by ${viewport.height}`;
  frame.style.cssText = `position:fixed;left:-${viewport.width + 100}px;top:0;width:${viewport.width}px;height:${viewport.height}px;border:0;opacity:0;pointer-events:none;`;
  frame.srcdoc = bossDocument(source, viewport, contentVersion);
  const loaded = new Promise<void>((resolve, reject) => {
    frame.onload = () => resolve();
    frame.onerror = () => reject(new Error("Could not render the design in a capture frame."));
  });
  document.body.appendChild(frame);
  try {
    await loaded;
    const doc = frame.contentDocument;
    if (!doc?.documentElement) throw new Error("The design capture frame is unavailable.");
    await doc.fonts?.ready;
    await Promise.all(Array.from(doc.images).map((image) => image.decode().catch(() => undefined)));
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const html2canvas = (await import("html2canvas")).default;
    const canvas = await html2canvas(doc.documentElement, {
      width: viewport.width,
      height: viewport.height,
      windowWidth: viewport.width,
      windowHeight: viewport.height,
      scale: 1,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });
    return canvas.toDataURL("image/png");
  } finally {
    frame.remove();
  }
}

export async function compareBossImages(reference: string, actual: string) {
  const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("A reference image could not be loaded."));
    image.src = src;
  });
  const [referenceImage, actualImage] = await Promise.all([load(reference), load(actual)]);
  if (referenceImage.width !== actualImage.width || referenceImage.height !== actualImage.height) return 0;
  const canvas = document.createElement("canvas");
  canvas.width = referenceImage.width;
  canvas.height = referenceImage.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Canvas comparison is unavailable in this browser.");
  context.drawImage(referenceImage, 0, 0);
  const referencePixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(actualImage, 0, 0);
  const actualPixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  let difference = 0;
  for (let index = 0; index < referencePixels.length; index += 1) {
    difference += Math.abs(referencePixels[index] - actualPixels[index]);
  }
  return Math.max(0, 100 * (1 - difference / (referencePixels.length * 255)));
}

export async function createBossHeatmap(reference: string, actual: string) {
  const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("A comparison image could not be loaded."));
    image.src = src;
  });
  const [referenceImage, actualImage] = await Promise.all([load(reference), load(actual)]);
  if (referenceImage.width !== actualImage.width || referenceImage.height !== actualImage.height) {
    throw new Error("The reference and submitted design have different dimensions.");
  }
  const canvas = document.createElement("canvas");
  canvas.width = referenceImage.width;
  canvas.height = referenceImage.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Canvas comparison is unavailable in this browser.");
  context.drawImage(referenceImage, 0, 0);
  const referencePixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(actualImage, 0, 0);
  const actualPixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const heat = context.createImageData(canvas.width, canvas.height);
  for (let index = 0; index < referencePixels.length; index += 4) {
    const red = Math.abs(referencePixels[index] - actualPixels[index]);
    const green = Math.abs(referencePixels[index + 1] - actualPixels[index + 1]);
    const blue = Math.abs(referencePixels[index + 2] - actualPixels[index + 2]);
    const alpha = Math.abs(referencePixels[index + 3] - actualPixels[index + 3]);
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

import { adminWorldElements } from "./admin-world-hooks";
import { normalizeSelfClosingTileShorthand } from "./expand-level-tiles";

const HTML_TAG =
  /<!--[\s\S]*?-->|<![^>]*>|<\/?[a-z][\w:-]*\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;
const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);
const SELF_CLOSING_TILES = new Set([
  "gem",
  "heart",
  "health",
  "spike",
  "spikes",
]);
const GROUP_RULE =
  /^@(media|supports|container|layer|scope|document|starting-style)\b/i;

type HtmlToken = {
  raw: string;
  start: number;
  end: number;
  name: string;
  closing: boolean;
};
type HtmlRange = {
  element: Element;
  start: number;
  end: number;
  depth: number;
};

function htmlTokens(source: string): HtmlToken[] {
  return Array.from(source.matchAll(HTML_TAG), (match) => {
    const raw = match[0];
    const tag = /^<\s*(\/)?\s*([a-z][\w:-]*)/i.exec(raw);
    return {
      raw,
      start: match.index,
      end: match.index + raw.length,
      name: tag?.[2].toLowerCase() ?? "",
      closing: Boolean(tag?.[1]),
    };
  });
}

function tagAttribute(raw: string, name: string) {
  const match = new RegExp(
    `\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s/>]+))`,
    "i",
  ).exec(raw);
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? null;
}

function matchesSourceTag(element: Element, token: HtmlToken) {
  if (element.localName !== token.name) return false;
  const id = tagAttribute(token.raw, "id");
  if (id !== null && element.id !== id) return false;
  const classes =
    tagAttribute(token.raw, "class")?.split(/\s+/).filter(Boolean) ?? [];
  return classes.every((name) => element.classList.contains(name));
}

function isTileShorthand(token: HtmlToken) {
  if (!token.raw.endsWith("/>") || token.name !== "div") return false;
  const classes = tagAttribute(token.raw, "class")?.split(/\s+/) ?? [];
  const id = tagAttribute(token.raw, "id");
  return (
    (classes.includes("tile") &&
      classes.some((name) => SELF_CLOSING_TILES.has(name))) ||
    ((id === "start" || id === "portal") &&
      classes.some((name) => ["block", "platform", "ground"].includes(name)))
  );
}

export function htmlWorldElementIndexAtOffset(
  source: string,
  offset: number,
): number | null {
  if (typeof DOMParser === "undefined") return null;
  const parsed = new DOMParser().parseFromString(
    normalizeSelfClosingTileShorthand(source),
    "text/html",
  );
  const root = parsed.querySelector("main.level");
  if (!root) return null;
  const tokens = htmlTokens(source);
  const rootTokenIndex = tokens.findIndex(
    (token) =>
      !token.closing &&
      token.name === "main" &&
      (tagAttribute(token.raw, "class") ?? "").split(/\s+/).includes("level"),
  );
  if (rootTokenIndex < 0) return null;

  const sourceElements = Array.from(root.querySelectorAll("*"));
  const ranges: HtmlRange[] = [];
  const stack: HtmlRange[] = [];
  let nextElement = 0;
  for (let index = rootTokenIndex + 1; index < tokens.length; index++) {
    const token = tokens[index];
    if (token.closing && token.name === "main") break;
    if (token.closing) {
      let match = stack.length - 1;
      while (match >= 0 && stack[match].element.localName !== token.name)
        match--;
      if (match >= 0) {
        for (let i = stack.length - 1; i > match; i--)
          stack[i].end = token.start;
        stack[match].end = token.end;
        stack.length = match;
      }
      continue;
    }
    if (!token.name) continue;

    let sourceElement: Element | undefined;
    for (let i = nextElement; i < sourceElements.length; i++) {
      if (matchesSourceTag(sourceElements[i], token)) {
        sourceElement = sourceElements[i];
        nextElement = i + 1;
        break;
      }
    }
    if (!sourceElement) continue;
    const range: HtmlRange = {
      element: sourceElement,
      start: token.start,
      end: source.length,
      depth: stack.length,
    };
    ranges.push(range);
    if (VOID_ELEMENTS.has(token.name) || isTileShorthand(token))
      range.end = token.end;
    else stack.push(range);
    if (token.name === "script" || token.name === "style") {
      const close = tokens.findIndex(
        (candidate, candidateIndex) =>
          candidateIndex > index &&
          candidate.closing &&
          candidate.name === token.name,
      );
      if (close >= 0) {
        range.end = tokens[close].end;
        stack.pop();
        index = close;
      }
    }
  }

  const items = adminWorldElements(root);
  const active = ranges
    .filter((range) => offset >= range.start && offset <= range.end)
    .sort((a, b) => b.depth - a.depth || a.end - a.start - (b.end - b.start));
  for (const range of active) {
    const index = items.findIndex((item) => item === range.element);
    if (index >= 0) return index;
  }
  return null;
}

function findBlockEnd(source: string, start: number, limit: number) {
  let depth = 1;
  let quote = "";
  for (let i = start; i < limit; i++) {
    const character = source[i];
    if (quote) {
      if (character === "\\") i++;
      else if (character === quote) quote = "";
      continue;
    }
    if (character === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      if (end < 0) return limit;
      i = end + 1;
    } else if (character === '"' || character === "'") quote = character;
    else if (character === "{") depth++;
    else if (character === "}" && --depth === 0) return i;
  }
  return limit;
}

function findCssSelector(
  source: string,
  start: number,
  limit: number,
  offset: number,
): string | null {
  let headerStart = start;
  let quote = "";
  let parentheses = 0;
  let brackets = 0;
  for (let i = start; i < limit; i++) {
    const character = source[i];
    if (quote) {
      if (character === "\\") i++;
      else if (character === quote) quote = "";
      continue;
    }
    if (character === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      if (end < 0) return null;
      i = end + 1;
    } else if (character === '"' || character === "'") quote = character;
    else if (character === "(") parentheses++;
    else if (character === ")") parentheses = Math.max(0, parentheses - 1);
    else if (character === "[") brackets++;
    else if (character === "]") brackets = Math.max(0, brackets - 1);
    else if (!parentheses && !brackets && character === ";")
      headerStart = i + 1;
    else if (!parentheses && !brackets && character === "}") return null;
    else if (!parentheses && !brackets && character === "{") {
      const header = source
        .slice(headerStart, i)
        .replace(/\/\*[\s\S]*?\*\//g, " ")
        .trim();
      const end = findBlockEnd(source, i + 1, limit);
      if (
        offset >= headerStart &&
        offset <= i &&
        header &&
        !header.startsWith("@")
      )
        return header;
      if (
        (GROUP_RULE.test(header) || (!header.startsWith("@") && header)) &&
        offset > i &&
        offset < end
      ) {
        const nested = findCssSelector(source, i + 1, end, offset);
        if (nested) return nested;
      }
      i = end;
      headerStart = i + 1;
    }
  }
  return null;
}

export function cssSelectorAtOffset(
  source: string,
  offset: number,
): string | null {
  return findCssSelector(source, 0, source.length, offset);
}

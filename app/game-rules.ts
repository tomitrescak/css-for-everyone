import type { CampaignLevel, LevelCodeVersion } from "./level-types";
import { compileSelectorRule, describeSelectorRule } from "./selector-rules.ts";

export const BUDGET_COSTS = { htmlElement: 5, htmlParameter: 1, cssSelector: 2, cssParameter: 1 } as const;
export const DEFAULT_HTML_BUDGET = 30;
export const DEFAULT_CSS_BUDGET = 30;
export const RUNNER_WORLD_HEIGHT = 300;

export const RUNNER_SCORE_WEIGHTS = {
  budget: 2,
  gems: 4,
  time: 1,
} as const;

export function calculateRunnerScore(budgetScore: number | null, timeScore: number, gemsCollected: number, gemsTotal: number) {
  const { budget, time, gems } = RUNNER_SCORE_WEIGHTS;
  const gemsScore = gemsTotal > 0
    ? Math.min(100, Math.floor((gemsCollected / gemsTotal) * 100))
    : null;
  const baseScore = (budgetScore ?? 0) * budget + timeScore * time;
  const baseWeight = (budgetScore === null ? 0 : budget) + time;
  return {
    gemsScore,
    total: Math.round(gemsScore === null
      ? baseScore / baseWeight
      : (baseScore + gemsScore * gems) / (baseWeight + gems)),
  };
}

export type BudgetUsage = {
  html: { elements: number; parameters: number; spent: number };
  css: { selectors: number; parameters: number; spent: number };
};

function increment(counts: Map<string, number>, key: string) {
  counts.set(key, (counts.get(key) ?? 0) + 1);
}

function htmlContentCounts(html: string) {
  const elements = new Map<string, number>();
  const parameters = new Map<string, number>();
  if (typeof DOMParser === "undefined") return { elements, parameters };
  const document = new DOMParser().parseFromString(html, "text/html");
  document.body.querySelectorAll("*").forEach((element) => {
    increment(elements, element.tagName.toLowerCase());
    Array.from(element.attributes).forEach((attribute) => increment(parameters, attribute.name.toLowerCase()));
  });
  return { elements, parameters };
}

function splitSelectors(value: string) {
  const selectors: string[] = [];
  let start = 0, depth = 0, quote = "";
  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    if (quote) {
      if (character === quote && value[index - 1] !== "\\") quote = "";
    } else if (character === "'" || character === '"') quote = character;
    else if (character === "(") depth += 1;
    else if (character === ")") depth = Math.max(0, depth - 1);
    else if (character === "," && depth === 0) {
      selectors.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }
  const last = value.slice(start).trim();
  if (last) selectors.push(last);
  return selectors;
}

function stripCssComments(css: string) {
  let output = "", quote = "", escaped = false;
  for (let index = 0; index < css.length; index += 1) {
    const character = css[index], next = css[index + 1];
    if (quote) {
      output += character;
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === quote) quote = "";
    } else if (character === "'" || character === '"') {
      quote = character;
      output += character;
    } else if (character === "/" && next === "*") {
      index += 2;
      while (index < css.length && !(css[index] === "*" && css[index + 1] === "/")) index += 1;
      index += 1;
    } else output += character;
  }
  return output;
}

function declarationCount(block: string) {
  let count = 0, start = 0, quote = "", escaped = false, parentheses = 0, brackets = 0, braces = 0;
  const countSegment = (segment: string) => {
    if (/^\s*(?:--[\w-]+|[-a-zA-Z][\w-]*)\s*:/.test(segment)) count += 1;
  };
  for (let index = 0; index < block.length; index += 1) {
    const character = block[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === quote) quote = "";
    } else if (character === "'" || character === '"') quote = character;
    else if (character === "(") parentheses += 1;
    else if (character === ")") parentheses = Math.max(0, parentheses - 1);
    else if (character === "[") brackets += 1;
    else if (character === "]") brackets = Math.max(0, brackets - 1);
    else if (character === "{") braces += 1;
    else if (character === "}") braces = Math.max(0, braces - 1);
    else if (character === ";" && parentheses === 0 && brackets === 0 && braces === 0) {
      countSegment(block.slice(start, index));
      start = index + 1;
    }
  }
  countSegment(block.slice(start));
  return count;
}

function countCssParameters(css: string) {
  const source = stripCssComments(css);
  let total = 0;
  const visit = (rules: string) => {
    let cursor = 0;
    while (cursor < rules.length) {
      while (cursor < rules.length && /[\s;]/.test(rules[cursor])) cursor += 1;
      if (cursor >= rules.length || rules[cursor] === "}") return;
      const preludeStart = cursor;
      let quote = "", escaped = false, parentheses = 0, opening = -1;
      for (; cursor < rules.length; cursor += 1) {
        const character = rules[cursor];
        if (quote) {
          if (escaped) escaped = false;
          else if (character === "\\") escaped = true;
          else if (character === quote) quote = "";
        } else if (character === "'" || character === '"') quote = character;
        else if (character === "(") parentheses += 1;
        else if (character === ")") parentheses = Math.max(0, parentheses - 1);
        else if (parentheses === 0 && character === ";") break;
        else if (parentheses === 0 && character === "{") { opening = cursor; break; }
        else if (parentheses === 0 && character === "}") return;
      }
      if (opening < 0) { cursor += 1; continue; }
      const prelude = rules.slice(preludeStart, opening).trim();
      let depth = 1, end = opening + 1, blockQuote = "", blockEscaped = false;
      for (; end < rules.length && depth > 0; end += 1) {
        const character = rules[end];
        if (blockQuote) {
          if (blockEscaped) blockEscaped = false;
          else if (character === "\\") blockEscaped = true;
          else if (character === blockQuote) blockQuote = "";
        } else if (character === "'" || character === '"') blockQuote = character;
        else if (character === "{") depth += 1;
        else if (character === "}") depth -= 1;
      }
      const block = rules.slice(opening + 1, Math.max(opening + 1, end - 1));
      if (/^@(media|supports|container|layer|document|scope|starting-style|(?:-[\w]+-)?keyframes)\b/i.test(prelude)) visit(block);
      else total += declarationCount(block);
      cursor = end;
    }
  };
  visit(source);
  return total;
}

function cssContentCounts(css: string) {
  const selectors = new Map<string, number>();
  const parameters = new Map<string, number>();
  if (typeof document === "undefined" || !document.head) return { selectors, parameters };
  const source = document.createElement("style");
  source.textContent = css;
  document.head.appendChild(source);
  const visit = (rules: CSSRuleList) => Array.from(rules).forEach((rule) => {
    if (rule.type === CSSRule.STYLE_RULE) {
      const styleRule = rule as CSSStyleRule;
      const selectorGroup = styleRule.selectorText.replace(/\s+/g, " ").trim();
      splitSelectors(selectorGroup).forEach((selector) => increment(selectors, selector));
    } else if ("cssRules" in rule) {
      try { visit((rule as CSSGroupingRule).cssRules); } catch { /* Ignore inaccessible nested stylesheet rules. */ }
    }
  });
  try { if (source.sheet) visit(source.sheet.cssRules); } catch { /* Invalid CSS has no counted rules until corrected. */ }
  source.remove();
  const rawParameters = countCssParameters(css);
  for (let index = 0; index < rawParameters; index += 1) increment(parameters, `parameter-${index}`);
  return { selectors, parameters };
}

function measureHtmlBudget(html: string): BudgetUsage["html"] {
  const currentHtml = htmlContentCounts(html);
  const elements = Array.from(currentHtml.elements.values()).reduce((total, count) => total + count, 0);
  const htmlParameters = Array.from(currentHtml.parameters.values()).reduce((total, count) => total + count, 0);
  return {
    elements,
    parameters: htmlParameters,
    spent: elements * BUDGET_COSTS.htmlElement + htmlParameters * BUDGET_COSTS.htmlParameter,
  };
}

function measureCssBudget(css: string): BudgetUsage["css"] {
  const currentCss = cssContentCounts(css);
  const selectors = Array.from(currentCss.selectors.values()).reduce((total, count) => total + count, 0);
  const cssParameters = Array.from(currentCss.parameters.values()).reduce((total, count) => total + count, 0);
  return {
    selectors,
    parameters: cssParameters,
    spent: selectors * BUDGET_COSTS.cssSelector + cssParameters * BUDGET_COSTS.cssParameter,
  };
}

export function measureBudget(source: LevelCodeVersion): BudgetUsage {
  return { html: measureHtmlBudget(source.html), css: measureCssBudget(source.css) };
}

export function findBudgetViolations(level: CampaignLevel, source: LevelCodeVersion) {
  const usage = measureLearnerBudget(level, source);
  const violations: string[] = [];
  for (const language of ["html", "css"] as const) {
    const entry = usage[language];
    if (entry && entry.spent > entry.budget) violations.push(`${language.toUpperCase()} budget exceeded (${entry.spent}/${entry.budget}).`);
  }
  return violations;
}

export function measureLearnerBudget(level: Pick<CampaignLevel, "initial" | "scoring" | "restrictions">, source: LevelCodeVersion) {
  const { readonlyHtml, readonlyCss } = level.restrictions;
  const baseline = readonlyHtml ? 0 : measureHtmlBudget(level.initial.html).spent;
  return {
    html: readonlyHtml ? null : {
      spent: Math.max(0, measureHtmlBudget(source.html).spent - baseline),
      budget: Math.max(0, (level.scoring.htmlBudget ?? DEFAULT_HTML_BUDGET) - baseline),
      baseline,
    },
    css: readonlyCss ? null : { ...measureCssBudget(source.css), budget: level.scoring.cssBudget ?? DEFAULT_CSS_BUDGET },
  };
}

export function scoreLearnerBudget(usage: ReturnType<typeof measureLearnerBudget>) {
  const scores = [usage.html, usage.css].flatMap((entry) => {
    if (!entry) return [];
    const { spent, budget } = entry;
    return [budget <= 0 ? (spent <= 0 ? 100 : 0) : Math.max(0, 100 * (1 - Math.max(0, spent - budget) / budget))];
  });
  return scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
}

export type RestrictionIssue = {
  message: string;
  /** Source the issue is located in; null for issues without an editor location. */
  language: "html" | "css" | null;
  /** Character ranges in that source to mark in the editor. */
  ranges: Array<{ start: number; end: number }>;
};
type Range = { start: number; end: number };

type CssScan = {
  /** Selector-list parts of every style rule (at-rule preludes excluded), comments blanked. */
  selectors: Array<Range & { text: string }>;
  /** Declarations in any block, comments blanked. */
  declarations: Array<Range & { name: string; value: string }>;
  /** Places where a string, comment, or bracket was left open; callers must reject these. */
  unsure: Range[];
  /** At-rules (statements or blocks) with escapes decoded and the name lowercased, e.g. "import". */
  atRules: Array<Range & { name: string }>;
  escapes: Range[];
  nestedBlocks: Range[];
};

/** Decodes CSS escapes in an at-rule name: `@\69mport` and `@IMPORT` both become "import". */
function atRuleName(text: string) {
  const match = /^@((?:\\[0-9a-f]{1,6}\s?|\\[^\r\n\f]|[\w-])+)/i.exec(text);
  if (!match) return "";
  return match[1]
    .replace(/\\([0-9a-f]{1,6})\s?|\\([^\r\n\f])/gi, (_escape, hex: string, character: string) =>
      hex ? String.fromCodePoint(Math.min(Number.parseInt(hex, 16) || 0xfffd, 0x10ffff)) : character,
    )
    .toLowerCase();
}

/**
 * String-, comment- and bracket-aware CSS scanner. Offsets always refer to the original source.
 * Comments are blanked; text inside strings and brackets never splits a rule, selector, or declaration.
 */
function scanCss(css: string): CssScan {
  const scan: CssScan = { selectors: [], declarations: [], unsure: [], atRules: [], escapes: [], nestedBlocks: [] };
  let masked = "";
  let chunkStart = 0;
  let commas: number[] = [];
  let depth = 0, blockDepth = 0;
  const flush = (end: number, kind: "prelude" | "declaration") => {
    const raw = masked.slice(chunkStart, end);
    const lead = raw.length - raw.trimStart().length;
    const text = raw.trim();
    if (text.startsWith("@")) scan.atRules.push({ start: chunkStart + lead, end: chunkStart + lead + text.length, name: atRuleName(text) });
    if (text) {
      if (kind === "prelude") {
        if (!text.startsWith("@")) {
          let partStart = chunkStart;
          for (const boundary of [...commas, end]) {
            const part = masked.slice(partStart, boundary);
            const partText = part.trim();
            if (partText) {
              const start = partStart + (part.length - part.trimStart().length);
              scan.selectors.push({ start, end: start + partText.length, text: partText });
            }
            partStart = boundary + 1;
          }
        }
      } else {
        const match = /^((?:--)?[-a-zA-Z][\w-]*)\s*:\s*([\s\S]*)$/.exec(text);
        if (match) scan.declarations.push({ start: chunkStart + lead, end: chunkStart + lead + text.length, name: match[1], value: match[2] });
      }
    }
  };
  for (let index = 0; index < css.length; index += 1) {
    const character = css[index];
    if (character === "/" && css[index + 1] === "*") {
      const close = css.indexOf("*/", index + 2);
      const end = close === -1 ? css.length : close + 2;
      if (close === -1) scan.unsure.push({ start: index, end: css.length });
      masked += " ".repeat(end - index);
      index = end - 1;
      continue;
    }
    if (character === '"' || character === "'") {
      let end = index + 1;
      while (end < css.length && css[end] !== character && css[end] !== "\n") end += (css[end] === "\\" ? 2 : 1);
      if (css[end] !== character) {
        scan.unsure.push({ start: index, end: Math.min(css.length, Math.max(end, index + 1)) });
        end = Math.min(end, css.length);
        masked += css.slice(index, end);
        index = end - 1;
        continue;
      }
      masked += css.slice(index, end + 1);
      index = end;
      continue;
    }
    masked += character;
    if (character === "\\") {
      scan.escapes.push({ start: index, end: Math.min(css.length, index + 2) });
      masked += css[index + 1] ?? "";
      index += 1;
    } else if (character === "(" || character === "[") depth += 1;
    else if (character === ")" || character === "]") depth = Math.max(0, depth - 1);
    else if (depth === 0) {
      if (character === ",") commas.push(masked.length - 1);
      else if (character === "{") {
        if (blockDepth > 0) scan.nestedBlocks.push({ start: index, end: index + 1 });
        blockDepth += 1;
        flush(masked.length - 1, "prelude");
        chunkStart = masked.length;
        commas = [];
      } else if (character === ";" || character === "}") {
        if (character === "}") blockDepth = Math.max(0, blockDepth - 1);
        flush(masked.length - 1, "declaration");
        chunkStart = masked.length;
        commas = [];
      }
    }
  }
  if (depth > 0) scan.unsure.push({ start: Math.max(0, css.length - 1), end: css.length });
  flush(masked.length, "declaration");
  return scan;
}

/** Ranges of comma-separated selectors in style rules that match the forbidden-selector rule. */
function cssSelectorRanges(scan: CssScan, forbidden: string): Range[] {
  const matches = compileSelectorRule(forbidden);
  return scan.selectors.filter((part) => matches(part.text)).map(({ start, end }) => ({ start, end }));
}

function cssPropertyRanges(scan: CssScan, rule: string): { ranges: Array<Range & { key: string }>; property: string; value: string } {
  const [propertyName, ...valueParts] = rule.split(":");
  const property = propertyName.trim().toLowerCase();
  const value = valueParts.join(":").replace(/\s*!important\s*$/i, "").trim().toLowerCase().replace(/\s+/g, " ");
  const ranges: Array<Range & { key: string }> = [];
  for (const declaration of scan.declarations) {
    const name = declaration.name.toLowerCase();
    const declaredValue = declaration.value.replace(/\s*!important\s*$/i, "").trim().toLowerCase().replace(/\s+/g, " ");
    if (name !== property || (value && declaredValue !== value)) continue;
    ranges.push({ start: declaration.start, end: declaration.end, key: `${name}:${declaredValue}` });
  }
  return { ranges, property, value };
}

export function findRestrictionIssues(level: CampaignLevel, playerSource: LevelCodeVersion): RestrictionIssue[] {
  const issues: RestrictionIssue[] = [];
  const scan = scanCss(playerSource.css);
  const allowedSelectors = (level.restrictions.allowedSelectors ?? []).map((entry) => entry.trim()).filter(Boolean);
  const allowedProperties = (level.restrictions.allowedProperties ?? []).map((entry) => entry.trim()).filter(Boolean);
  const hasAllowlist = allowedSelectors.length > 0 || allowedProperties.length > 0;
  if (scan.unsure.length && (hasAllowlist || level.restrictions.forbiddenSelectors.length || level.restrictions.forbiddenProperties.length)) {
    // Fail safe: CSS the scanner cannot read with certainty is rejected rather than allowed.
    issues.push({ message: "The CSS has an unterminated string, comment, or bracket. Close it so the rules can be checked.", language: "css", ranges: scan.unsure });
  }
  if (hasAllowlist) {
    if (scan.escapes.length) issues.push({ message: "CSS escapes are not allowed when this level uses an allowlist. Write the selector, property, or value without escapes.", language: "css", ranges: scan.escapes });
    if (scan.atRules.length) issues.push({ message: "CSS at-rules are not allowed when this level uses an allowlist.", language: "css", ranges: scan.atRules.map(({ start, end }) => ({ start, end })) });
    if (allowedSelectors.length) {
      if (scan.nestedBlocks.length) issues.push({ message: "Nested CSS rules are not allowed when this level limits selectors.", language: "css", ranges: scan.nestedBlocks });
      for (const selector of scan.selectors) {
        const original = playerSource.css.slice(selector.start, selector.end);
        if (original.includes("/*") || !allowedSelectors.includes(selector.text.trim())) {
          issues.push({ message: `The selector ${original.trim()} is not in this level's allowed selectors.`, language: "css", ranges: [{ start: selector.start, end: selector.end }] });
        }
      }
    }
    if (allowedProperties.length) {
      for (const declaration of scan.declarations) {
        const name = declaration.name.startsWith("--") ? declaration.name : declaration.name.toLowerCase();
        const value = declaration.value.trim();
        const allowed = allowedProperties.some((rule) => {
          const separator = rule.indexOf(":");
          const rawProperty = (separator < 0 ? rule : rule.slice(0, separator)).trim();
          const property = rawProperty.startsWith("--") ? rawProperty : rawProperty.toLowerCase();
          return property === name && (separator < 0 || rule.slice(separator + 1).trim() === value);
        });
        if (!allowed) issues.push({ message: `${declaration.name}: ${declaration.value.trim()} is not in this level's allowed CSS properties or values.`, language: "css", ranges: [{ start: declaration.start, end: declaration.end }] });
      }
    }
    if (!level.restrictions.readonlyHtml && typeof DOMParser !== "undefined") {
      const doc = new DOMParser().parseFromString(playerSource.html, "text/html");
      if (doc.querySelector("[style], style, link[rel~='stylesheet'], iframe, object, embed")) {
        issues.push({ message: "Inline styles, stylesheets, and embedded documents in editable HTML are not allowed when this level uses an allowlist.", language: "html", ranges: [] });
      }
    }
  }
  if (!hasAllowlist && (level.restrictions.forbiddenSelectors.length || level.restrictions.forbiddenProperties.length)) {
    // @import pulls in rules the scanner cannot read; @scope and @layer can bypass selector restrictions.
    const hasSelectorRestrictions = level.restrictions.forbiddenSelectors.length > 0;
    const blocked = scan.atRules.filter((rule) =>
      rule.name === "import" || (hasSelectorRestrictions && (rule.name === "scope" || rule.name === "layer")),
    );
    for (const name of ["import", "scope", "layer"] as const) {
      const ranges = blocked.filter((rule) => rule.name === name).map(({ start, end }) => ({ start, end }));
      if (ranges.length) issues.push({ message: `@${name} is not allowed in this level.`, language: "css", ranges });
    }
  }
  for (const selector of level.restrictions.forbiddenSelectors) {
    const added = cssSelectorRanges(scan, selector);
    if (added.length) issues.push({ message: "Selector rule “" + describeSelectorRule(selector) + "” is not allowed.", language: "css", ranges: added });
  }
  for (const rule of level.restrictions.forbiddenProperties) {
    const player = cssPropertyRanges(scan, rule);
    const added = player.ranges;
    if (added.length) {
      issues.push({
        message: player.value ? `${player.property}: ${player.value} is not allowed.` : `The ${player.property} CSS property is not allowed.`,
        language: "css",
        ranges: added,
      });
    }
  }
  return issues;
}

export function findRestrictionViolations(level: CampaignLevel, playerSource: LevelCodeVersion) {
  return findRestrictionIssues(level, playerSource).map((issue) => issue.message);
}

export function elementLabel(element: Element) {
  if (element.id) return `#${element.id}`;
  const classes = Array.from(element.classList).map((className) => `.${className}`).join("");
  return `${element.tagName.toLowerCase()}${classes}`;
}

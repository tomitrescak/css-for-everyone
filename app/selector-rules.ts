/**
 * Beginner-friendly selector rules, compiled to a matcher over a single (already comma-split) selector.
 *
 *   class            any class selector
 *   .bottom          the .bottom class, anywhere in a selector
 *   id               any id selector
 *   #hero            the #hero id, anywhere in a selector
 *   element          any element (type) selector
 *   single element   a selector that is only one element, e.g. `p`
 *   div, span        these specific elements
 *   *                the universal selector
 *   attribute        any [attribute] selector
 *   pseudo           any :pseudo-class or ::pseudo-element
 *   "div > *"        exactly this selector (whitespace around combinators ignored)
 *   interactive control states only   allowlist: plain `.hover-trap`, `.switch`, or `.press` controls (optionally with interaction states), or selectors rooted at one control and a state
 *   :not()            the :not() pseudo-class
 */

export function normalizeSelector(selector: string) {
  return selector
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\\([0-9a-f]{1,6})\s?|\\([^\r\n\f])/gi, (_escape, hex: string, character: string) =>
      hex ? String.fromCodePoint(Math.min(Number.parseInt(hex, 16), 0x10ffff)) : character,
    )
    .trim()
    .toLowerCase()
    .replace(/\s*([>+~])\s*/g, " $1 ")
    .replace(/\s+/g, " ");
}

const NAME = "[\\w-]+";

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Removes classes, ids, attributes and pseudos so only element names and combinators remain. */
function elementsOnly(selector: string) {
  return selector
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/[.#]-?[_a-z][\w-]*/gi, " ")
    .replace(/::?[\w-]+/g, " ");
}

function elementNames(selector: string) {
  return [...elementsOnly(selector).matchAll(/(^|[\s>+~(,])([a-z][\w-]*)/gi)].map((match) => match[2].toLowerCase());
}

const INTERACTION_RULE = "interactive control states only";
const INTERACTION_CONTROLS = [".hover-trap", ".switch", ".press"] as const;

export function describeSelectorRule(rule: string) {
  const text = rule.trim();
  const lower = text.toLowerCase();
  if (lower === INTERACTION_RULE) {
    return "Every selector must be a plain .hover-trap, .switch, or .press control (optionally with an interaction state), or start with a control and its matching state: :hover for .hover-trap, :focus or :focus-visible for .switch, and :active for .press";
  }
  if (lower === ":not()") return "The :not() pseudo-class";
  const pseudo = /^:([\w-]+)(\(\))?$/.exec(text);
  if (pseudo) return `The :${pseudo[1]} pseudo-class`;
  if (/^(["'])(.*)\1$/.test(text)) return `Exactly the selector ${text.slice(1, -1)}`;
  if (lower === "class") return "Any class selector, like .box";
  if (lower === "id") return "Any id selector, like #box";
  if (lower === "element") return "Any element selector, like div or p";
  if (lower === "single element") return "A selector made of just one element, like p";
  if (lower === "attribute") return "Any attribute selector, like [href]";
  if (lower === "pseudo") return "Any pseudo-class or pseudo-element, like :hover";
  if (text === "*") return "The universal selector *";
  if (text.startsWith(".")) return `The ${text} class, anywhere in a selector`;
  if (text.startsWith("#")) return `The ${text} id, anywhere in a selector`;
  return `These elements: ${text}`;
}

export function compileSelectorRule(rule: string): (selector: string) => boolean {
  const text = rule.trim();
  const lower = text.toLowerCase();

  if (lower === INTERACTION_RULE) {
    // Each selector part must be a bare control (optionally state-styled), or start
    // with one control and its matching state before a sibling/descendant tail.
    return (selector) => {
      const normalized = normalizeSelector(selector);
      const control = INTERACTION_CONTROLS.map(escapeRegExp).join("|");
      const head = new RegExp("^(" + control + ")((?::(?:hover|focus-visible|focus|active))*)(?![\\w:.#\\[-])([\\s\\S]*)$").exec(normalized);
      if (!head) return true;
      const [, controlName, states, tail] = head;
      if (tail === "") return false;
      if (!/^\s/.test(tail)) return true;
      const matchingStates: Record<string, readonly string[]> = {
        ".hover-trap": [":hover"],
        ".switch": [":focus", ":focus-visible"],
        ".press": [":active"],
      };
      const stateList = states.match(/:(?:hover|focus-visible|focus|active)/g) ?? [];
      return stateList.length === 0 || stateList.some((state) => !matchingStates[controlName].includes(state));
    };
  }
  if (lower === ":not()") return (selector) => /:not\s*\(/i.test(normalizeSelector(selector));
  const pseudo = /^:([\w-]+)(\(\))?$/.exec(text);
  if (pseudo) {
    const [, name, functionMarker] = pseudo;
    const pattern = functionMarker
      ? new RegExp(`:${escapeRegExp(name)}\\s*\\(`, "i")
      : new RegExp(`:${escapeRegExp(name)}(?![\\w-])`, "i");
    return (selector) => pattern.test(normalizeSelector(selector));
  }

  const quoted = /^(["'])(.*)\1$/.exec(text);
  if (quoted) {
    const exact = normalizeSelector(quoted[2]);
    return (selector) => normalizeSelector(selector) === exact;
  }
  if (lower === "class") return (selector) => new RegExp(`\\.${NAME}`).test(selector);
  if (lower === "id") return (selector) => new RegExp(`#${NAME}`).test(selector);
  if (lower === "element") return (selector) => elementNames(selector).length > 0;
  if (lower === "single element") return (selector) => /^[a-z][\w-]*$/i.test(selector.trim());
  if (lower === "attribute") return (selector) => /\[/.test(selector);
  if (lower === "pseudo") return (selector) => /:/.test(selector);
  if (text === "*") return (selector) => /\*/.test(selector);
  if (text.startsWith(".")) {
    const pattern = new RegExp(`${escapeRegExp(text)}(?![\\w-])`, "i");
    return (selector) => pattern.test(selector);
  }
  if (text.startsWith("#")) {
    const pattern = new RegExp(`${escapeRegExp(text)}(?![\\w-])`, "i");
    return (selector) => pattern.test(selector);
  }
  const names = new Set(text.split(",").map((name) => name.trim().toLowerCase()).filter(Boolean));
  return (selector) => elementNames(selector).some((name) => names.has(name));
}

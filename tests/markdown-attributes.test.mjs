import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Markdown } from "@revealjs/react";
import { MarkdownAttributes, prepareMarkdownCodeAttributes } from "../app/markdown-attributes.ts";

test("fence attributes are preserved without changing code contents", () => {
  const token = {
    type: "code",
    lang: 'css [1|2|3] {data-id="code1" code:data-fragment-index="2"}',
    text: '.button { color: red; }\n{.fragment}',
  };
  prepareMarkdownCodeAttributes(token);
  assert.match(token.lang, /^css \[1\|2\|3\] markdown-attributes-/);
  assert.equal(token.text, '.button { color: red; }\n{.fragment}');
  const other = { type: "text", lang: 'example {.fragment}' };
  prepareMarkdownCodeAttributes(other);
  assert.equal(other.lang, 'example {.fragment}');
  const noLanguage = { type: "code", lang: '{.fragment}' };
  prepareMarkdownCodeAttributes(noLanguage);
  assert.match(noLanguage.lang, /^ markdown-attributes-/);
});

test("invalid and unsafe fence attributes remain literal", () => {
  for (const attributes of ["color: red", ".fragment onclick=\"alert(1)\"", "href=\"javascript:alert(1)\"", "iframe:src=\"https://example.com\"", 'a:href="java\tscript:alert(1)"']) {
    const token = { type: "code", lang: `html {${attributes}}` };
    prepareMarkdownCodeAttributes(token);
    assert.equal(token.lang, `html {${attributes}}`);
  }
});

test("the Markdown renderer leaves braces inside code examples unchanged", () => {
  const markdown = [
    "```css [1|2] {code:data-fragment-index=\"2\"}",
    ".button { color: red; }",
    "{.fragment}",
    "```",
    "",
    "Inline `{.fragment}`.",
    "",
    "````markdown",
    "```css {.fragment}",
    "```",
    "````",
    "",
    "> ```css {.fragment}",
    "> .nested { color: blue; }",
    "> ```",
  ].join("\n");
  const html = renderToStaticMarkup(React.createElement(Markdown, {
    options: { walkTokens: prepareMarkdownCodeAttributes },
  }, markdown));
  assert.match(html, /data-line-numbers="1\|2"/);
  assert.match(html, /markdown-attributes-code%3Adata-fragment-index/);
  assert.match(html, /\.button \{ color: red; \}\n\{\.fragment\}/);
  assert.match(html, /<code>\{\.fragment\}<\/code>/);
  assert.match(html, /```css \{\.fragment\}/);
  assert.match(html, /\.nested \{ color: blue; \}/);
  assert.equal((html.match(/markdown-attributes-/g) ?? []).length, 2);
});

function element(tagName, text = "") {
  const attrs = new Map();
  const classes = new Set();
  const textNode = { nodeType: 3, textContent: text };
  return {
    tagName,
    children: [],
    ownerDocument: { createElement: (tag) => element(tag.toUpperCase()) },
    style: {},
    childNodes: [textNode],
    firstChild: textNode,
    querySelectorAll(selector) {
      return this.children.flatMap((child) =>
        [...(child.tagName.toLowerCase() === selector ? [child] : []), ...child.querySelectorAll(selector)]
      );
    },
    querySelector(selector) {
      return selector === ":scope > code"
        ? this.children.find((child) => child.tagName === "CODE") ?? null
        : null;
    },
    parentElement: null,
    previousElementSibling: null,
    lastElementChild: null,
    lastChild: textNode,
    classList: {
      add: (value) => classes.add(value),
      remove: (value) => classes.delete(value),
      contains: (value) => classes.has(value),
      [Symbol.iterator]: () => classes.values(),
    },
    setAttribute: (name, value) => attrs.set(name, value),
    getAttribute: (name) => attrs.get(name) ?? null,
    hasAttribute: (name) => attrs.has(name),
    removeAttribute: (name) => attrs.delete(name),
    closest: () => null,
    remove() { this.removed = true; },
    before(sibling) { this.insertedBefore = sibling; },
    append(child) { this.children.push(child); child.parentElement = this; },
  };
}

test("plugin applies text and fence attributes to the intended elements", () => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  try {
    const paragraph = element("P", "A point {.fragment .fade-up data-fragment-index=\"0\"}");
    const item = element("LI");
    const itemParagraph = element("P", "List item {.fragment wrap:.fade-out}");
    item.lastElementChild = itemParagraph;
    itemParagraph.parentElement = item;
    const literal = element("P", "CSS uses { color: red }");
    const code = element("CODE");
    const pre = element("PRE");
    code.parentElement = pre;
    code.classList.add("css");
    pre.children.push(code);
    code.setAttribute("data-line-numbers", "1|2");
    code.classList.add(`markdown-attributes-${encodeURIComponent('data-id="code1" .fragment data-fragment-index="1" code:data-fragment-index="2" code:data-fragment-id="0"')}`);
    const root = {
      querySelectorAll: (selector) => selector === "section pre > code"
        ? [code]
        : [paragraph, item, itemParagraph, literal],
    };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.equal(paragraph.lastChild.textContent, "A point");
    assert.ok(paragraph.classList.contains("fragment"));
    assert.ok(paragraph.classList.contains("fade-up"));
    assert.equal(paragraph.getAttribute("data-fragment-index"), "0");
    assert.ok(item.classList.contains("fragment"));
    assert.ok(item.insertedBefore.classList.contains("fade-out"));
    assert.equal(item.insertedBefore.children[0], item);
    assert.equal(literal.lastChild.textContent, "CSS uses { color: red }");
    assert.ok(code.classList.contains("css"));
    assert.ok(pre.classList.contains("fragment"));
    assert.equal(pre.getAttribute("data-id"), "code1");
    assert.equal(pre.getAttribute("data-fragment-index"), "1");
    assert.equal(code.getAttribute("data-fragment-index"), "2");
    assert.equal(code.getAttribute("data-fragment-id"), "0");
  } finally {
    globalThis.Node = previousNode;
  }
});

test("target prefixes apply to matching descendants without modifying code text", () => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  try {
    const paragraph = element("P", ' and more {data-id="parent" code:data-id="child" code:.marked}');
    const first = element("CODE", "{.fragment}");
    const second = element("CODE", ".button { color: red; }");
    paragraph.children.push(first, second);
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [] : [paragraph] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.equal(paragraph.getAttribute("data-id"), "parent");
    assert.equal(paragraph.lastChild.textContent, " and more");
    for (const code of [first, second]) {
      assert.equal(code.getAttribute("data-id"), "child");
      assert.ok(code.classList.contains("marked"));
    }
    assert.equal(first.lastChild.textContent, "{.fragment}");
    assert.equal(second.lastChild.textContent, ".button { color: red; }");
  } finally {
    globalThis.Node = previousNode;
  }
});

test("a missing descendant leaves attributes unapplied and reports the error", (t) => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  const warn = t.mock.method(console, "warn", () => {});
  try {
    const paragraph = element("P", 'Text {data-id="parent" wrap:.fragment code:data-id="child"}');
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [] : [paragraph] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.equal(paragraph.getAttribute("data-id"), null);
    assert.equal(paragraph.lastChild.textContent, 'Text {data-id="parent" wrap:.fragment code:data-id="child"}');
    assert.equal(paragraph.insertedBefore, undefined);
    assert.match(warn.mock.calls[0].arguments[0], /no descendant matches "code"/);
  } finally {
    globalThis.Node = previousNode;
  }
});

test("wrap attributes create a span around the element without changing its own attributes", () => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  try {
    const paragraph = element("P", 'Example {.fragment data-fragment-index="0" wrap:.fragment .fade-out data-fragment-index="1" code:data-id="example"}');
    const code = element("CODE", "{.literal}");
    paragraph.children.push(code);
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [] : [paragraph] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    const wrapper = paragraph.insertedBefore;
    assert.equal(wrapper.tagName, "SPAN");
    assert.equal(wrapper.style.display, "block");
    assert.equal(wrapper.children[0], paragraph);
    assert.ok(paragraph.classList.contains("fragment"));
    assert.equal(paragraph.getAttribute("data-fragment-index"), "0");
    assert.ok(wrapper.classList.contains("fragment"));
    assert.ok(wrapper.classList.contains("fade-out"));
    assert.equal(wrapper.getAttribute("data-fragment-index"), "1");
    assert.equal(code.getAttribute("data-id"), "example");
    assert.equal(code.lastChild.textContent, "{.literal}");
    assert.equal(paragraph.lastChild.textContent, "Example");
  } finally {
    globalThis.Node = previousNode;
  }
});

test("consecutive attribute lines target a blockquote and its wrapper", () => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  try {
    const quote = element("BLOCKQUOTE");
    const paragraph = element("P", 'The selector chooses elements.\n{.info fragment .fade-left data-fragment-index="0"}\n{ wrap:.fragment semi-fade-out data-fragment-index="1"}');
    quote.lastElementChild = paragraph;
    paragraph.parentElement = quote;
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [] : [quote, paragraph] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    for (const name of ["info", "fragment", "fade-left"])
      assert.ok(quote.classList.contains(name));
    assert.equal(quote.getAttribute("data-fragment-index"), "0");
    assert.equal(paragraph.lastChild.textContent, "The selector chooses elements.");
    const wrapper = quote.insertedBefore;
    assert.equal(wrapper.children[0], quote);
    assert.ok(wrapper.classList.contains("fragment"));
    assert.ok(wrapper.classList.contains("semi-fade-out"));
    assert.equal(wrapper.getAttribute("data-fragment-index"), "1");
  } finally {
    globalThis.Node = previousNode;
  }
});

test("consecutive groups reset their target and retain later overrides", () => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  try {
    const paragraph = element("P", 'Text {wrap:.fragment data-id="wrapper"}\n{.fragment data-id="element"}\n{wrap:.fade-out data-id="later"}');
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [] : [paragraph] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.ok(paragraph.classList.contains("fragment"));
    assert.equal(paragraph.getAttribute("data-id"), "element");
    assert.ok(paragraph.insertedBefore.classList.contains("fragment"));
    assert.ok(paragraph.insertedBefore.classList.contains("fade-out"));
    assert.equal(paragraph.insertedBefore.getAttribute("data-id"), "later");
    assert.equal(paragraph.lastChild.textContent, "Text");
  } finally {
    globalThis.Node = previousNode;
  }
});

test("invalid or unmatched consecutive groups stay visible and are not partially applied", (t) => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  const warn = t.mock.method(console, "warn", () => {});
  try {
    const invalidText = 'Text {.fragment}\n{.bad onclick="alert(1)"}';
    const missingText = 'Text {.fragment}\n{code:data-id="missing"}';
    const invalid = element("P", invalidText);
    const missing = element("P", missingText);
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [] : [invalid, missing] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.equal(invalid.lastChild.textContent, invalidText);
    assert.equal(invalid.classList.contains("fragment"), false);
    assert.equal(missing.lastChild.textContent, missingText);
    assert.equal(missing.classList.contains("fragment"), false);
    assert.match(warn.mock.calls[0].arguments[0], /no descendant matches "code"/);
  } finally {
    globalThis.Node = previousNode;
  }
});

test("fence header and post-block wrapper attributes share one wrapper", () => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  try {
    const pre = element("PRE");
    const code = element("CODE", "# code");
    pre.children.push(code);
    code.parentElement = pre;
    code.classList.add(`markdown-attributes-${encodeURIComponent('data-id="code1" wrap:.fragment data-fragment-index="1"')}`);
    const line = element("P", '{code:data-id="inner" wrap:.fade-out data-fragment-index="2"}');
    line.previousElementSibling = pre;
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [code] : [line] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    const wrapper = pre.insertedBefore;
    assert.equal(wrapper.tagName, "SPAN");
    assert.equal(wrapper.children[0], pre);
    assert.ok(wrapper.classList.contains("fragment"));
    assert.ok(wrapper.classList.contains("fade-out"));
    assert.equal(wrapper.getAttribute("data-fragment-index"), "2");
    assert.equal(pre.getAttribute("data-id"), "code1");
    assert.equal(code.getAttribute("data-id"), "inner");
    assert.equal(code.lastChild.textContent, "# code");
    assert.equal(line.removed, true);
  } finally {
    globalThis.Node = previousNode;
  }
});

test("consecutive lines after a fence preserve following text and code braces", () => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  try {
    const pre = element("PRE");
    const code = element("CODE", ".demo { color: red; }\n{.literal}");
    pre.children.push(code);
    code.parentElement = pre;
    code.classList.add(`markdown-attributes-${encodeURIComponent('data-id="header"')}`);
    const line = element("P", '{wrap:.fragment .fade-out data-fragment-index="1"}\n{.fragment data-id="after" code:data-fragment-index="3"}\nFollowing text');
    line.previousElementSibling = pre;
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [code] : [line] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.equal(pre.getAttribute("data-id"), "after");
    assert.ok(pre.classList.contains("fragment"));
    assert.equal(code.getAttribute("data-fragment-index"), "3");
    assert.equal(code.lastChild.textContent, ".demo { color: red; }\n{.literal}");
    assert.equal(pre.insertedBefore.getAttribute("data-fragment-index"), "1");
    assert.ok(pre.insertedBefore.classList.contains("fade-out"));
    assert.equal(line.firstChild.textContent, "Following text");
    assert.equal(line.removed, undefined);
  } finally {
    globalThis.Node = previousNode;
  }
});

test("consecutive lines after a fence are removed together or left untouched on failure", (t) => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  const warn = t.mock.method(console, "warn", () => {});
  try {
    const pre = element("PRE");
    const code = element("CODE");
    pre.children.push(code);
    code.parentElement = pre;
    const line = element("P", '{.fragment}\n{wrap:.fade-out}');
    line.previousElementSibling = pre;
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [code] : [line] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.ok(pre.classList.contains("fragment"));
    assert.ok(pre.insertedBefore.classList.contains("fade-out"));
    assert.equal(line.removed, true);

    const otherPre = element("PRE");
    const otherCode = element("CODE");
    otherPre.children.push(otherCode);
    otherCode.parentElement = otherPre;
    const invalidText = '{.fragment}\n{span:data-id="missing"}';
    const invalid = element("P", invalidText);
    invalid.previousElementSibling = otherPre;
    const otherRoot = { querySelectorAll: (selector) => selector === "section pre > code" ? [otherCode] : [invalid] };
    MarkdownAttributes.init({ getRevealElement: () => otherRoot });
    assert.equal(otherPre.classList.contains("fragment"), false);
    assert.equal(invalid.firstChild.textContent, invalidText);
    assert.equal(invalid.removed, undefined);
    assert.match(warn.mock.calls[0].arguments[0], /no descendant matches "span"/);
  } finally {
    globalThis.Node = previousNode;
  }
});

test("legacy code highlight indices move to code without changing pre fragments", () => {
  const code = element("CODE");
  const pre = element("PRE");
  code.parentElement = pre;
  code.setAttribute("data-line-numbers", "1|2|3");
  pre.setAttribute("data-fragment-index", "2");
  const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [code] : [] };
  MarkdownAttributes.init({ getRevealElement: () => root });
  assert.equal(code.getAttribute("data-fragment-index"), "2");
  assert.equal(pre.getAttribute("data-fragment-index"), null);
  pre.classList.add("fragment");
  pre.setAttribute("data-fragment-index", "1");
  MarkdownAttributes.init({ getRevealElement: () => root });
  assert.equal(pre.getAttribute("data-fragment-index"), "1");
  assert.equal(code.getAttribute("data-fragment-index"), "2");
});

test("an explicit pre index remains on pre when the plugin runs again", () => {
  const code = element("CODE");
  const pre = element("PRE");
  code.parentElement = pre;
  pre.children.push(code);
  code.setAttribute("data-line-numbers", "1|2");
  code.classList.add(`markdown-attributes-${encodeURIComponent('data-fragment-index="3"')}`);
  const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [code] : [] };
  MarkdownAttributes.init({ getRevealElement: () => root });
  MarkdownAttributes.init({ getRevealElement: () => root });
  assert.equal(pre.getAttribute("data-fragment-index"), "3");
  assert.equal(code.getAttribute("data-fragment-index"), null);
});

test("attributes after a code block combine with its fence-header attributes", () => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  try {
    const code = element("CODE", "{.literal}");
    const pre = element("PRE");
    code.parentElement = pre;
    pre.children.push(code);
    code.setAttribute("data-line-numbers", "1|2");
    code.classList.add(`markdown-attributes-${encodeURIComponent('data-id="header" code:data-fragment-index="1"')}`);
    const line = element("P", '{.fragment data-id="after" data-fragment-index="3" code:data-fragment-index="2"}');
    line.previousElementSibling = pre;
    const root = {
      querySelectorAll: (selector) => selector === "section pre > code"
        ? [code]
        : line.removed ? [] : [line],
    };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.ok(pre.classList.contains("fragment"));
    assert.equal(pre.getAttribute("data-id"), "after");
    assert.equal(pre.getAttribute("data-fragment-index"), "3");
    assert.equal(code.getAttribute("data-fragment-index"), "2");
    assert.equal(code.lastChild.textContent, "{.literal}");
    assert.equal(line.removed, true);
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.equal(pre.getAttribute("data-fragment-index"), "3");
    assert.equal(code.getAttribute("data-fragment-index"), "2");
  } finally {
    globalThis.Node = previousNode;
  }
});

test("attribute lines after code preserve subsequent text and ordinary paragraphs", () => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  try {
    const code = element("CODE");
    const pre = element("PRE");
    code.parentElement = pre;
    pre.children.push(code);
    const paragraph = element("P", "{.fragment}\nFollowing text ");
    const strong = element("STRONG", "bold");
    strong.nodeType = 1;
    paragraph.childNodes.push(strong);
    paragraph.lastChild = strong;
    paragraph.previousElementSibling = pre;
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [code] : [paragraph] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.ok(pre.classList.contains("fragment"));
    assert.equal(paragraph.firstChild.textContent, "Following text ");
    assert.equal(paragraph.removed, undefined);
    assert.equal(strong.lastChild.textContent, "bold");

    pre.classList.remove("fragment");
    const ordinary = element("P", "{.fragment} is example text");
    ordinary.previousElementSibling = pre;
    const ordinaryRoot = { querySelectorAll: (selector) => selector === "section pre > code" ? [code] : [ordinary] };
    MarkdownAttributes.init({ getRevealElement: () => ordinaryRoot });
    assert.equal(pre.classList.contains("fragment"), false);
    assert.equal(ordinary.firstChild.textContent, "{.fragment} is example text");
  } finally {
    globalThis.Node = previousNode;
  }
});

test("unmatched descendant targets after code stay visible and report a warning", (t) => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  const warn = t.mock.method(console, "warn", () => {});
  try {
    const code = element("CODE");
    const pre = element("PRE");
    code.parentElement = pre;
    pre.children.push(code);
    const line = element("P", '{.fragment span:data-id="missing"}');
    line.previousElementSibling = pre;
    const root = { querySelectorAll: (selector) => selector === "section pre > code" ? [code] : [line] };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.equal(pre.classList.contains("fragment"), false);
    assert.equal(line.lastChild.textContent, '{.fragment span:data-id="missing"}');
    assert.equal(line.removed, undefined);
    assert.match(warn.mock.calls[0].arguments[0], /no descendant matches "span"/);
  } finally {
    globalThis.Node = previousNode;
  }
});

test("standalone blockquote attributes style the whole question or answer", () => {
  const previousNode = globalThis.Node;
  globalThis.Node = { TEXT_NODE: 3 };
  try {
    const question = element("BLOCKQUOTE");
    const questionText = element("P", "Which button matches?\n{ .qa question }");
    question.lastElementChild = questionText;
    questionText.parentElement = question;
    const answer = element("BLOCKQUOTE");
    const answerText = element("P", "Both.\n{ .qa .answer .fragment .fade-down }");
    answer.lastElementChild = answerText;
    answerText.parentElement = answer;
    const inlineQuote = element("BLOCKQUOTE");
    const inlineText = element("P", "A quote {.fragment}");
    inlineQuote.lastElementChild = inlineText;
    inlineText.parentElement = inlineQuote;
    const info = element("BLOCKQUOTE");
    const infoText = element("P", 'Write "red-button" without the dot.\n{.info wrap:.fragment}');
    info.lastElementChild = infoText;
    infoText.parentElement = info;
    const warning = element("BLOCKQUOTE");
    const warningText = element("P", "Take care.\n{.warning .fragment}");
    warning.lastElementChild = warningText;
    warningText.parentElement = warning;
    const root = {
      querySelectorAll: (selector) => selector === "section pre > code"
        ? []
        : [question, questionText, answer, answerText, inlineQuote, inlineText, info, infoText, warning, warningText],
    };
    MarkdownAttributes.init({ getRevealElement: () => root });
    assert.ok(question.classList.contains("qa"));
    assert.ok(question.classList.contains("question"));
    assert.equal(questionText.lastChild.textContent, "Which button matches?");
    for (const name of ["qa", "answer", "fragment", "fade-down"])
      assert.ok(answer.classList.contains(name));
    assert.equal(answerText.lastChild.textContent, "Both.");
    assert.equal(answerText.classList.contains("fragment"), false);
    assert.ok(inlineText.classList.contains("fragment"));
    assert.equal(inlineQuote.classList.contains("fragment"), false);
    assert.ok(info.classList.contains("info"));
    assert.ok(info.insertedBefore.classList.contains("fragment"));
    assert.equal(info.insertedBefore.children[0], info);
    assert.equal(infoText.lastChild.textContent, 'Write "red-button" without the dot.');
    assert.ok(warning.classList.contains("warning"));
    assert.ok(warning.classList.contains("fragment"));
    assert.equal(warningText.lastChild.textContent, "Take care.");
  } finally {
    globalThis.Node = previousNode;
  }
});

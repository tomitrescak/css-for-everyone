import assert from "node:assert/strict";
import test from "node:test";
import { compileSelectorRule } from "../app/selector-rules.ts";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("./") && !/\.\w+$/.test(specifier)) specifier += ".ts";
    return nextResolve(specifier, context);
  },
});
const { findRestrictionIssues } = await import("../app/game-rules.ts");

const restrict = compileSelectorRule("interactive control states only");
const usesNegation = compileSelectorRule(":not()");

test("rejects selectors that are not rooted at one of the three interaction controls", () => {
  const examples = [
    ".spike", ".TRAP", "[ data-damage ]", "BODY", "main.level", "*",
    ".hover-trap .spike", ".switch ~ .gate .spike", ".press .lift .spike",
    ".switch/**/ ~ /**/ .gate .spike", ".\\73 pike", ".tile>:first-child", ".xs:first-child",
    "div div:first-of-type", ".tile:nth-child(n+3)>:first-child", "[class~=spike]",
    ":is(.spike,:hover)", ".spike:where(:hover,.spike)", ".spike:is(:hover,*)",
    ".level:has(.spike,:hover) .spike", "body:hover .spike", "html:hover .spike",
    "*:hover .spike", ".level:hover .spike", ".level:focus-within .spike",
    ".level:has(.switch:hover) .spike", ".switch:is(:hover,.x) ~ .gate .spike",
    ".switch.spike:hover ~ .gate", ".switch:first-child:hover ~ .gate",
    ".switch:hover.x ~ .gate", ".switchy:hover ~ .gate", ".switch:hoverx ~ .gate",
    ".hover-trap:hoverx .spike", ".press:first-child:active ~ .lift",
    ".hover-trap:active ~ * .spike", ".hover-trap:active ~ .gate .spike", ".hover-trap:active ~ .lift .spike",
    ".switch:hover ~ * .spike", ".switch:hover ~ .gate .spike", ".switch:hover ~ .lift .spike",
    ".press:focus ~ .lift .spike", ".press:hover ~ .lift .spike",
    ".hover-trap:hover:focus .spike", ".switch:focus:hover ~ .gate .spike", "from", "to", "50%",
    "~ .gate .spike", ".gate", ".hover-trap:hover, body .spike",
  ];
  for (const selector of examples) assert.equal(restrict(selector), true, selector);
});

test("accepts plain controls and state-rooted hover, focus, and active selectors", () => {
  const examples = [
    ".hover-trap", ".switch", ".press", ".hover-trap:hover", ".switch:focus",
    ".press:active", ".SWITCH:Focus-visible", ".hover-trap:hover .spike",
    ".switch:focus ~ .gate .spike", ".press:active ~ .lift .spike",
    ".switch:focus~.gate .spike", ".press:active ~ .lift > :first-child",
    ".switch:focus-visible ~ .gate .spike", ".switch:hover", ".press:focus", ".hover-trap:active",
  ];
  for (const selector of examples) assert.equal(restrict(selector), false, selector);
});

test("blocks negated interactions including case, whitespace, and comments", () => {
  for (const selector of [
    ".switch:not(:hover) ~ .gate .spike",
    ".switch:NOT ( :hover ) ~ .gate .spike",
    ".switch:not/**/( :hover ) ~ .gate .spike",
  ]) assert.equal(usesNegation(selector), true, selector);
});

test("blocks out-of-scope relational and type-position pseudo-classes", () => {
  const restrictedLevel = {
    restrictions: {
      forbiddenSelectors: [
        ":has()",
        ":first-of-type",
        ":last-of-type",
        ":nth-of-type()",
        ":nth-last-of-type()",
        ":only-of-type",
      ],
      forbiddenProperties: [],
    },
  };
  const selectors = [
    "b:has(+ b)",
    "section b:first-of-type",
    "header i:last-of-type",
    "u:nth-of-type(4)",
    "aside s:nth-last-of-type(2)",
    "b:only-of-type",
  ];
  for (const selector of selectors) {
    assert.equal(findRestrictionIssues(restrictedLevel, { html: "", css: `${selector}{border:solid}` }).length, 1, selector);
  }
  assert.deepEqual(
    findRestrictionIssues(restrictedLevel, {
      html: "",
      css: "b:first-child, i:last-child, u:nth-child(4), s:nth-child(odd), em:lang(fr){border:solid}",
    }),
    [],
  );
});

const level = {
  restrictions: { forbiddenSelectors: ["interactive control states only", ":not()"], forbiddenProperties: ["animation"] },
};
const issues = (css) => findRestrictionIssues(level, { html: "", css });
const selectorIssue = (css) => issues(css).some((issue) => issue.message.startsWith("Selector rule"));

test("selector scanner is not fooled by strings containing ; } , or comment markers", () => {
  const bypasses = [
    ".spike[x=\";.hover-trap:hover .spike\"],.spike{display:none}",
    ".spike[x=\"}.switch:focus ~ .gate\"],.spike{display:none}",
    ".spike[x=\"/*\"],.spike{display:none} /* c */",
    ".spike[x=\"/*\"] , .spike{display:none} /* c */",
    ".a{content:\"/*\"} .spike{display:none} /* c */",
    ".spike{display:none}",
    "@media (min-width:1px){.spike{display:none}}",
  ];
  for (const css of bypasses) assert.equal(selectorIssue(css), true, css);
});

test("mismatched interaction tails use the clear rule explanation", () => {
  const result = issues(".switch:hover ~ .gate .spike{display:none}");
  assert.equal(result.some((issue) => issue.message.includes("Every selector must be a plain .hover-trap, .switch, or .press control")), true);
});

test("legitimate paired state routes and plain restyling pass the scanner", () => {
  const good = [
    ".hover-trap:hover .spike{display:none}",
    ".switch:focus ~ .gate .spike, .hover-trap:hover .spike{display:none}",
    ".press:active ~ .lift .spike{display:none}",
    ".switch{content:\"a;b/*\"}.switch:focus ~ .gate .spike{display:none}",
    ".switch:hover{background:#147c78}.press:active ~ .lift .spike{display:none}",
  ];
  for (const css of good) assert.deepEqual(issues(css), [], css);
});

test("forbidden properties are still found after a string containing a comment opener", () => {
  assert.equal(issues(".switch{content:\"/*\"} .switch:focus{animation:x 1s} /* c */").some((i) => i.message.includes("animation")), true);
  assert.equal(issues(".press:active{--x:\";\";animation:x 1s}").some((i) => i.message.includes("animation")), true);
});

test("unterminated strings, comments, and brackets are rejected", () => {
  for (const css of [".switch{content:\"abc}", ".hover-trap:hover{} /* open", ".switch[x=\"a\"{color:red}", ".press:active{background:url(a}"]) {
    assert.equal(issues(css).length > 0, true, css);
  }
});

test("@import, @scope, and @layer remain blocked for selector restrictions", () => {
  const rejected = [
    ["@import url(\"data:text/css,.spike{display:none}\");", "import"],
    ["@\\69mport url(\"data:text/css,.spike{display:none}\");", "import"],
    ["@IMPORT url(\"data:text/css,.spike{display:none}\");", "import"],
    ["@scope (.spike){display:none}", "scope"],
    ["@sc\\6fpe (.spike){display:none}", "scope"],
    ["@SCOPE (.spike){display:none}", "scope"],
    ["@layer a{.switch{transform:skewY(-20deg)!important}}", "layer"],
    ["@LAYER a{.switch{transform:skewY(-20deg)!important}}", "layer"],
  ];
  for (const [css, name] of rejected) {
    assert.equal(issues(css).some((issue) => issue.message.startsWith("@" + name)), true, css);
  }
});

test("@layer is rejected only when selector restrictions are present", () => {
  const validStateRule = "@layer a{.switch:focus ~ .gate .spike{display:none}}";
  assert.equal(issues(validStateRule).some((issue) => issue.message.startsWith("@layer")), true);
  const propertyOnly = { restrictions: { forbiddenSelectors: [], forbiddenProperties: ["animation"] } };
  assert.deepEqual(findRestrictionIssues(propertyOnly, { html: "", css: validStateRule }), []);
});

test("@import is rejected by property-only restrictions too; @scope only by selector rules", () => {
  const propertyOnly = { restrictions: { forbiddenSelectors: [], forbiddenProperties: ["animation"] } };
  assert.equal(findRestrictionIssues(propertyOnly, { html: "", css: "@import \"a.css\";" }).length, 1);
  assert.equal(findRestrictionIssues(propertyOnly, { html: "", css: "@scope (.a){:scope{color:red}}" }).length, 0);
  const none = { restrictions: { forbiddenSelectors: [], forbiddenProperties: [] } };
  assert.equal(findRestrictionIssues(none, { html: "", css: "@import \"a.css\";" }).length, 0);
});

test("allowlists accept exact selectors and property names or explicit values, with prohibitions taking precedence", () => {
  const restricted = { restrictions: {
    forbiddenSelectors: [], forbiddenProperties: ["display: none"],
    allowedSelectors: [".bridge", "#portal"], allowedProperties: ["padding", "margin-left: 16px", "display"],
    readonlyHtml: true,
  } };
  const check = (css) => findRestrictionIssues(restricted, { html: "", css });
  assert.deepEqual(check(".bridge, #portal { padding: 2px 12px; margin-left: 16px; display: block }"), []);
  for (const css of [".bridge, .other { padding: 2px }", ".bridge:hover { padding: 2px }", ".bridge { width: 10px }", "#portal { margin-left: 17px }", ".bridge { display: none }"]) {
    assert.ok(check(css).length, css);
  }
  assert.ok(check(".bridge { margin-left: 16px !important }").length);
});

test("allowlists reject bypasses involving escaped identifiers, at-rules and selector comments", () => {
  const restricted = { restrictions: { forbiddenSelectors: [], forbiddenProperties: [], allowedSelectors: [".bridge", ".bridge .tile"], allowedProperties: ["padding"] } };
  for (const css of [
    ".bridge { w\\69 dth: 100px }",
    ".br\\69 dge { padding: 1px }",
    ".bridge/**/.tile { padding: 1px }",
    "@import url('data:text/css,.bridge{width:100px}');",
    "@media (min-width:1px) {.bridge { padding: 1px }}",
    ".bridge { padding: 1px; & .tile { width: 9px } }",
    ".bridge { .bridge { padding: 1px } }",
  ]) assert.ok(findRestrictionIssues(restricted, { html: "", css }).length, css);
});

test("empty allowlists do not change legacy restriction behavior", () => {
  const unrestricted = { restrictions: { forbiddenSelectors: [], forbiddenProperties: [], allowedSelectors: [], allowedProperties: [] } };
  assert.deepEqual(findRestrictionIssues(unrestricted, { html: "", css: "@import 'a.css'; .other { width: 1px }" }), []);
});

test("allowlisted values preserve significant whitespace inside strings", () => {
  const restricted = { restrictions: { forbiddenSelectors: [], forbiddenProperties: [], allowedProperties: ['content: "a b"'] } };
  assert.deepEqual(findRestrictionIssues(restricted, { html: "", css: '.x { content: "a b" }' }), []);
  assert.ok(findRestrictionIssues(restricted, { html: "", css: '.x { content: "a  b" }' }).length);
});

test("allowlists reject embedded CSS in editable HTML but permit locked scaffolding", () => {
  const original = globalThis.DOMParser;
  globalThis.DOMParser = class {
    parseFromString(html) { return { querySelector: () => html.includes("style=") ? {} : null }; }
  };
  try {
    const restrictions = { forbiddenSelectors: [], forbiddenProperties: [], allowedProperties: ["padding"] };
    const source = { html: '<div style="width: 500px"></div>', css: ".x { padding: 1px }" };
    assert.ok(findRestrictionIssues({ restrictions }, source).some((issue) => issue.language === "html"));
    assert.deepEqual(findRestrictionIssues({ restrictions: { ...restrictions, readonlyHtml: true } }, source), []);
  } finally {
    if (original === undefined) delete globalThis.DOMParser;
    else globalThis.DOMParser = original;
  }
});


test("allowlists preserve case for custom property names", () => {
  const restricted = { restrictions: { forbiddenSelectors: [], forbiddenProperties: [], allowedProperties: ["--size", "COLOR"] } };
  assert.deepEqual(findRestrictionIssues(restricted, { html: "", css: ".x { --size: 5px; color: red }" }), []);
  assert.ok(findRestrictionIssues(restricted, { html: "", css: ".x { --Size: 5px }" }).length);
});

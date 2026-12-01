import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import type { CampaignLevel } from "../../../../app/level-types.ts";

function ruleForBridge() {
  const sheets = Array.from(container.ownerDocument.styleSheets);
  for (const sheet of sheets) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    const rule = Array.from(rules).find(
      (item): item is CSSStyleRule =>
        item.type === CSSRule.STYLE_RULE &&
        (item as CSSStyleRule).selectorText === ".bridge",
    );
    if (rule) return rule;
  }
  assert.equal(false, true);
  return null;
}

it("keeps the approved route and accessible labels fixed", () => {
  const level = container.querySelector<HTMLElement>("main.level");
  assert.exists(level);
  if (!level) return;

  assert.equal(level.children.length, 3);
  assert.equal(level.getAttribute("class"), "level");
  assert.equal(level.querySelector(":scope > style"), null);
  assert.equal(level.querySelector("#start")?.getAttribute("aria-label"), "Start platform");
  assert.equal(level.querySelector("#bridge")?.getAttribute("aria-label"), "Bridge with gem");
  assert.equal(level.querySelector("#portal")?.getAttribute("aria-label"), "Portal platform");
  assert.equal(level.querySelectorAll("#start, #bridge, #portal").length, 3);
});

it("keeps the fixed route slot open when learner CSS tries to hide it", () => {
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const slot = bridge?.parentElement;
  const portal = container.querySelector<HTMLElement>("#portal");
  const authoredStyle = container.querySelector<HTMLStyleElement>("#runner-authored-css");
  assert.exists(bridge);
  assert.exists(slot);
  assert.exists(portal);
  assert.exists(authoredStyle);
  if (!bridge || !slot || !portal || !authoredStyle) return;

  const original = authoredStyle.textContent;
  try {
    for (const selector of [".tile", "main > .tile", ".tile:not(.gem)"]) {
      authoredStyle.textContent = `${selector} { display: none; }`;
      const view = container.ownerDocument.defaultView!;
      assert.equal(view.getComputedStyle(slot).display, "flex");
      assert.equal(slot.getBoundingClientRect().width, 220);
      assert.equal(bridge.getBoundingClientRect().width, 0);
      assert.equal(Math.abs(slot.getBoundingClientRect().right - portal.getBoundingClientRect().left) < 1, true);
    }
  } finally {
    authoredStyle.textContent = original;
  }
});

it("keeps the bridge hidden without learner CSS and lets the class rule override the baseline", () => {
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const authoredStyle = container.querySelector<HTMLStyleElement>("#runner-authored-css");
  assert.exists(bridge);
  assert.exists(authoredStyle);
  if (!bridge || !authoredStyle) return;

  const original = authoredStyle.textContent;
  try {
    authoredStyle.textContent = "";
    assert.equal(container.ownerDocument.defaultView!.getComputedStyle(bridge).display, "none");
    authoredStyle.textContent = ".bridge { display: block; }";
    assert.equal(container.ownerDocument.defaultView!.getComputedStyle(bridge).display, "block");
  } finally {
    authoredStyle.textContent = original;
  }
});

it("starts without a bridge box while preserving the fixed 220px route slot", () => {
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const slot = bridge?.parentElement;
  const portal = container.querySelector<HTMLElement>("#portal");
  const rule = ruleForBridge();
  assert.exists(bridge);
  assert.exists(slot);
  assert.exists(portal);
  if (!bridge || !slot || !portal || !rule) return;

  const original = rule.style.getPropertyValue("display");
  try {
    rule.style.setProperty("display", "none");
    const rect = bridge.getBoundingClientRect();
    assert.equal(rect.width, 0);
    assert.equal(rect.height, 0);
    assert.equal(container.ownerDocument.defaultView!.getComputedStyle(slot).width, "220px");
    assert.equal(portal.getBoundingClientRect().left, slot.getBoundingClientRect().right);
  } finally {
    if (original) rule.style.setProperty("display", original);
    else rule.style.removeProperty("display");
  }
});

it("renders a solid-topped bridge that fills the gap from start to portal", () => {
  const start = container.querySelector<HTMLElement>("#start");
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const slot = bridge?.parentElement;
  const portal = container.querySelector<HTMLElement>("#portal");
  assert.exists(start);
  assert.exists(bridge);
  assert.exists(slot);
  assert.exists(portal);
  if (!start || !bridge || !slot || !portal) return;

  const view = container.ownerDocument.defaultView!;
  const bridgeRect = bridge.getBoundingClientRect();
  const startRect = start.getBoundingClientRect();
  const slotRect = slot.getBoundingClientRect();
  const portalRect = portal.getBoundingClientRect();
  const style = view.getComputedStyle(bridge);

  assert.equal(bridgeRect.width > 0 && bridgeRect.height > 0, true);
  assert.equal(style.borderTopStyle, "solid");
  assert.equal(Number.parseFloat(style.borderTopWidth) > 2, true);
  assert.equal(Math.abs(startRect.right - slotRect.left) < 1, true);
  assert.equal(Math.abs(slotRect.right - portalRect.left) < 1, true);
  assert.equal(Math.abs(bridgeRect.left - slotRect.left) < 1, true);
  assert.equal(Math.abs(bridgeRect.right - slotRect.right) < 1, true);
  assert.equal(bridge.classList.contains("gem"), true);
});

it("accepts inline-block as a box-generating alternate when route geometry remains intact", () => {
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const slot = bridge?.parentElement;
  const portal = container.querySelector<HTMLElement>("#portal");
  const rule = ruleForBridge();
  assert.exists(bridge);
  assert.exists(slot);
  assert.exists(portal);
  if (!bridge || !slot || !portal || !rule) return;

  const original = rule.style.getPropertyValue("display");
  try {
    rule.style.setProperty("display", "inline-block");
    const view = container.ownerDocument.defaultView!;
    const bridgeRect = bridge.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    const portalRect = portal.getBoundingClientRect();
    assert.equal(bridgeRect.width > 0 && bridgeRect.height > 0, true);
    assert.equal(view.getComputedStyle(bridge).borderTopStyle, "solid");
    assert.equal(Number.parseFloat(view.getComputedStyle(bridge).borderTopWidth) > 2, true);
    assert.equal(Math.abs(bridgeRect.left - slotRect.left) < 1, true);
    assert.equal(Math.abs(bridgeRect.right - slotRect.right) < 1, true);
    assert.equal(Math.abs(slotRect.right - portalRect.left) < 1, true);
  } finally {
    if (original) rule.style.setProperty("display", original);
    else rule.style.removeProperty("display");
  }
});

it("allows only the approved display declarations and rejects shortcut syntax", async () => {
  const response = await fetch("/game/levels/03-10-vanishing-bridge/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as {
    restrictions: CampaignLevel["restrictions"];
  };
  const level = { restrictions: definition.restrictions } as unknown as CampaignLevel;

  for (const value of ["none", "block", "block !important", "inline-block", "inline-block !important"]) {
    const violations = findRestrictionViolations(level, {
      html: "",
      css: `.bridge { display: ${value}; }`,
    });
    assert.equal(violations.length, 0);
  }

  for (const css of [
    ".bridge { display: flex; }",
    ".bridge { display: block flex; }",
    ".bridge { display: block grid; }",
    ".bridge { display: block table; }",
    ".bridge { display: block flow; }",
    ".bridge { display: inline flow-root; }",
    ".tile { display: none !important; }",
    ".bridge { display: revert-layer; }",
    ".bridge { display: var(--x, flex); }",
    ".bridge { display: fl\\65 x; }",
    ".bridge { displ\\61 y: flex; }",
    ".tile { border-bottom: 999px solid red; }",
    "@media all { .bridge { display: block; } }",
  ]) {
    const violations = findRestrictionViolations(level, {
      html: "",
      css,
    });
    assert.equal(violations.length > 0, true);
  }
});

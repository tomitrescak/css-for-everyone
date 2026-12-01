import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

const expectedAccent = "rgb(156, 23, 77)";
const starterAccent = "rgb(54, 92, 62)";
const fallback = /var\(--accent,\s*#5a365f\)/i;

function luminance(color: string) {
  const channels = color.match(/\d+/g)?.slice(0, 3).map(Number);
  assert.equal(channels?.length, 3);
  const linear = channels!.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(first: string, second: string) {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

function accentParts() {
  const page = container.querySelector<HTMLElement>(".festival-page");
  const heading = page?.querySelector<HTMLElement>("h1");
  const card = page?.querySelector<HTMLElement>(".event-card");
  const status = page?.querySelector<HTMLElement>(".festival-status");
  assert.equal(page !== null, true);
  assert.equal(heading !== null, true);
  assert.equal(card !== null, true);
  assert.equal(status !== null, true);
  return { page: page!, heading: heading!, card: card!, status: status! };
}

function sheetRule(selector: string) {
  const rules = Array.from(container.ownerDocument.styleSheets).flatMap((sheet) =>
    Array.from((sheet as CSSStyleSheet).cssRules),
  );
  const rule = rules.find(
    (item): item is CSSStyleRule =>
      item.type === CSSRule.STYLE_RULE &&
      (item as CSSStyleRule).selectorText === selector,
  );
  assert.equal(rule !== undefined, true);
  return rule!;
}

function assertAccentColors(expected: string) {
  const { page, heading, card, status } = accentParts();
  const view = container.ownerDocument.defaultView!;
  assert.equal(view.getComputedStyle(heading).color, expected);
  assert.equal(view.getComputedStyle(card).borderTopColor, expected);
  assert.equal(view.getComputedStyle(status).backgroundColor, expected);
}

it("contains the fixed festival heading, two cards, and color-independent status text", () => {
  const { page, status } = accentParts();
  assert.equal(page.querySelectorAll(".event-card").length, 2);
  assert.equal(page.querySelector("h1")?.textContent?.trim(), "Campus Arts Festival");
  assert.equal(
    status.textContent?.replace(/\s+/g, " ").trim(),
    "Registration open — Tickets are available at the welcome desk.",
  );
});

it("uses the supplied solution palette on each actual background", () => {
  const { page, card, heading, status } = accentParts();
  const view = container.ownerDocument.defaultView!;
  assert.equal(view.getComputedStyle(page).backgroundColor, "rgb(255, 248, 232)");
  assert.equal(view.getComputedStyle(page).color, "rgb(36, 33, 61)");
  assert.equal(view.getComputedStyle(card).backgroundColor, "rgb(36, 33, 61)");
  assert.equal(view.getComputedStyle(card).color, "rgb(255, 248, 232)");
  assert.equal(view.getComputedStyle(heading).color, expectedAccent);
  assert.equal(view.getComputedStyle(card).borderTopColor, expectedAccent);
  assert.equal(view.getComputedStyle(status).backgroundColor, expectedAccent);
  assert.equal(view.getComputedStyle(status).color, "rgb(255, 248, 232)");
});

it("keeps the deliberately different starter palette readable but visibly wrong", () => {
  const { page, card, heading, status } = accentParts();
  const view = container.ownerDocument.defaultView!;
  const pageRule = sheetRule(".festival-page");
  const cardRule = sheetRule(".event-card");
  const originalPage = pageRule.style.cssText;
  const originalCard = cardRule.style.cssText;

  try {
    pageRule.style.setProperty("--accent", "#365c3e");
    pageRule.style.setProperty("background-color", "#d7f2c2");
    pageRule.style.setProperty("color", "#18351d");
    cardRule.style.setProperty("background-color", "#1c5a33");
    cardRule.style.setProperty("color", "#f3ffe8");

    const pageBackground = view.getComputedStyle(page).backgroundColor;
    const pageText = view.getComputedStyle(page).color;
    const cardBackground = view.getComputedStyle(card).backgroundColor;
    const cardText = view.getComputedStyle(card).color;
    const starterAccentColor = view.getComputedStyle(heading).color;
    const statusText = view.getComputedStyle(status).color;
    const statusBackground = view.getComputedStyle(status).backgroundColor;

    assert.equal(pageBackground, "rgb(215, 242, 194)");
    assert.equal(pageText, "rgb(24, 53, 29)");
    assert.equal(cardBackground, "rgb(28, 90, 51)");
    assert.equal(cardText, "rgb(243, 255, 232)");
    assert.equal(starterAccentColor, starterAccent);
    assert.equal(view.getComputedStyle(card).borderTopColor, starterAccent);
    assert.equal(statusBackground, starterAccent);
    assert.equal(statusText, "rgb(255, 248, 232)");

    assert.equal(pageBackground !== "rgb(255, 248, 232)", true);
    assert.equal(cardBackground !== "rgb(36, 33, 61)", true);
    assert.equal(contrastRatio(pageText, pageBackground) >= 4.5, true);
    assert.equal(contrastRatio(cardText, cardBackground) >= 4.5, true);
    assert.equal(contrastRatio(starterAccentColor, pageBackground) >= 4.5, true);
    assert.equal(contrastRatio(statusText, statusBackground) >= 4.5, true);
  } finally {
    pageRule.style.cssText = originalPage;
    cardRule.style.cssText = originalCard;
  }
});

it("shows that changing one inherited token updates all three accent details", () => {
  const { page } = accentParts();
  try {
    page.style.setProperty("--accent", "#365c3e");
    assertAccentColors(starterAccent);
    page.style.setProperty("--accent", "#9c174d");
    assertAccentColors(expectedAccent);
  } finally {
    page.style.removeProperty("--accent");
  }
});

it("authors one custom property and three fallback-form consumers in the solution", () => {
  const pageRule = sheetRule(".festival-page");
  const headingRule = sheetRule(".festival-page h1");
  const cardRule = sheetRule(".event-card");
  const statusRule = sheetRule(".festival-status");

  assert.equal(pageRule.style.getPropertyValue("--accent").trim(), "#9c174d");
  assert.equal(fallback.test(headingRule.cssText), true);
  assert.equal(fallback.test(cardRule.cssText), true);
  assert.equal(fallback.test(statusRule.cssText), true);
  assert.equal(
    pageRule.cssText.match(/--accent\s*:/gi)?.length,
    1,
  );
});

// These tests validate the authored solution and demonstrate the intended
// one-token behavior. They do not inspect learner-submitted CSS. The builder's
// pixel and budget scoring cannot enforce custom-property reuse; that requires
// a manual source check.

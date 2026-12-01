import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("uses content-box to reach the landing without changing the reference", () => {
  const ferry = container.querySelector<HTMLElement>("#ferry");
  const reference = container.querySelector<HTMLElement>("#reference");
  const landing = container.querySelector<HTMLElement>("#landing");
  const slot = ferry?.parentElement;
  assert.exists(ferry);
  assert.exists(reference);
  assert.exists(landing);
  assert.exists(slot);
  if (!ferry || !reference || !landing || !slot) return;

  const view = container.ownerDocument.defaultView!;
  const style = view.getComputedStyle(ferry);
  const ferryRect = ferry.getBoundingClientRect();
  const referenceRect = reference.getBoundingClientRect();
  const landingRect = landing.getBoundingClientRect();
  const slotRect = slot.getBoundingClientRect();
  // Chromium lays out in 1/64px units and snaps each border to a device
  // pixel. Admin preview zoom changes the iframe's effective pixel ratio.
  const pixelRatio = view.devicePixelRatio || 1;
  const layoutTolerance = 2 / (64 * pixelRatio);
  const edgeTolerance = 2 / pixelRatio + 2 * layoutTolerance;
  const near = (actual: number, expected: number, tolerance: number) =>
    Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance;
  const width = parseFloat(style.width);
  const paddingLeft = parseFloat(style.paddingLeft);
  const paddingRight = parseFloat(style.paddingRight);
  const borderLeft = parseFloat(style.borderLeftWidth);
  const borderRight = parseFloat(style.borderRightWidth);
  assert.equal(style.boxSizing, "content-box");
  assert.equal(near(width, 100, layoutTolerance), true);
  assert.equal(near(paddingLeft, 45, layoutTolerance), true);
  assert.equal(near(paddingRight, 45, layoutTolerance), true);
  assert.equal(style.borderTopStyle, "solid");
  assert.equal(near(ferryRect.width, width + paddingLeft + paddingRight + borderLeft + borderRight, layoutTolerance), true);
  assert.equal(near(ferryRect.width, 196, edgeTolerance), true);
  assert.equal(near(referenceRect.width, 100, layoutTolerance), true);
  assert.equal(view.getComputedStyle(reference).boxSizing, "border-box");
  assert.equal(near(ferryRect.right, slotRect.right, edgeTolerance), true);
  assert.equal(near(slotRect.right, landingRect.left, layoutTolerance), true);
});

it("allows only the specified ferry selectors and declarations", async () => {
  const response = await fetch("/game/levels/04-06-border-box-ferry/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as {
    restrictions: CampaignLevel["restrictions"];
  };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".ferry { width: 100px; height: 14px; padding: 0 45px; box-sizing: border-box; }",
    ".ferry { width: 100px; height: 14px; padding: 0 45px; box-sizing: content-box; }",
    "#ferry { box-sizing: content-box; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".ferry { width: 196px; }",
    ".ferry { padding: 0 93px; }",
    "#reference { box-sizing: content-box; }",
    ".ferry { box-sizing: initial; }",
    ".ferry { box-sizing: content-box !important; }",
    "@media all { .ferry { box-sizing: content-box; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

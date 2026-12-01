import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("uses the two container widths to reach both teleport starts", () => {
  const narrow = container.querySelector<HTMLElement>(".slot.narrow");
  const wide = container.querySelector<HTMLElement>(".slot.wide");
  const first = container.querySelector<HTMLElement>("#bridge-narrow");
  const second = container.querySelector<HTMLElement>("#bridge-wide");
  const launchOne = container.querySelector<HTMLElement>("#launch-one");
  const launchTwo = container.querySelector<HTMLElement>("#launch-two");
  for (const element of [narrow, wide, first, second, launchOne, launchTwo]) assert.exists(element);
  if (!narrow || !wide || !first || !second || !launchOne || !launchTwo) return;
  const near = (a: number, b: number) => Math.abs(a - b) < 2;
  assert.equal(near(narrow.getBoundingClientRect().width, 180), true);
  assert.equal(near(wide.getBoundingClientRect().width, 400), true);
  assert.equal(near(first.getBoundingClientRect().width, 180), true);
  assert.equal(near(second.getBoundingClientRect().width, 280), true);
  assert.equal(near(first.getBoundingClientRect().right, launchOne.getBoundingClientRect().left), true);
  assert.equal(near(second.getBoundingClientRect().right, launchTwo.getBoundingClientRect().left), true);
  for (const bridge of [first, second]) {
    assert.equal(bridge.classList.contains("gem"), true);
    assert.equal(bridge.classList.contains("right"), true);
    assert.equal(container.ownerDocument.defaultView!.getComputedStyle(bridge).borderTopStyle, "solid");
  }
});

it("allows only the specified bridge widths", async () => {
  const response = await fetch("/game/levels/10-11-min-function-route/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const value of ["100px", "180px", "min(100%, 280px)", "min(280px, 100%)"]) {
    assert.equal(findRestrictionViolations(level, { html: "", css: `.bridge { width: ${value}; }` }).length, 0);
  }
  for (const css of [
    ".bridge { WIDTH: min(100%, 280px); }",
    ".bridge { width: min(100%, 280px); /* shared width */ }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  for (const css of [
    ".bridge { width: 280px; }",
    ".bridge { width: 100%; }",
    ".bridge { width: 400px; }",
    ".bridge { width: min(100%, 280px) !important; }",
    "#bridge-narrow { width: 180px; }",
    ".bridge { max-width: 280px; }",
    "@media all { .bridge { width: 280px; } }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
});

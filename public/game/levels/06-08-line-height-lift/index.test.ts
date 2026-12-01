import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("uses two spaced lines to make a reachable solid carrier", () => {
  const start = container.querySelector<HTMLElement>("#start");
  const carrier = container.querySelector<HTMLElement>(".carrier");
  const label = container.querySelector<HTMLElement>(".label");
  const landing = container.querySelector<HTMLElement>("#landing");
  assert.exists(start);
  assert.exists(carrier);
  assert.exists(label);
  assert.exists(landing);
  if (!start || !carrier || !label || !landing) return;

  const view = container.ownerDocument.defaultView!;
  const style = view.getComputedStyle(label);
  const source = start.getBoundingClientRect();
  const frame = carrier.getBoundingClientRect();
  const text = label.getBoundingClientRect();
  const target = landing.getBoundingClientRect();
  const lineHeight = parseFloat(style.lineHeight);
  assert.equal([30, 32, 36].some((value) => Math.abs(lineHeight - value) < 0.1), true);
  assert.equal(Math.abs(text.height - lineHeight * 2) < 0.1, true);
  assert.equal(label.querySelectorAll("br").length, 1);
  assert.equal(label.textContent?.trim(), "FestivalMusic");
  assert.equal(view.getComputedStyle(carrier).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(landing).borderTopStyle, "solid");
  assert.equal(Math.abs(source.right - frame.left) < 1, true);
  assert.equal(Math.abs(frame.right - target.left) < 1, true);
  assert.equal(source.top - frame.top > 0 && source.top - frame.top <= 20, true);
  assert.equal(frame.top - target.top > 0 && frame.top - target.top <= 20, true);
});

it("permits only the specified label declarations", async () => {
  const response = await fetch("/game/levels/06-08-line-height-lift/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as CampaignLevel;
  for (const value of ["0.6", "1", "1.2", "1.5", "1.6", "1.8"]) {
    assert.equal(findRestrictionViolations(level, { html: "", css: `.label { line-height: ${value}; }` }).length, 0);
  }
  for (const css of [
    ".label { line-height: 1.9; }",
    ".label { height: 60px; }",
    ".carrier { line-height: 1.5; }",
    ".label { line-height: 1.5 !important; }",
    "@media all { .label { line-height: 1.5; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

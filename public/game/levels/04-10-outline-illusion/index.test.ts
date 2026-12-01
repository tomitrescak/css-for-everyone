import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("supports the outlined bridge with a solid top border and keeps the step below 20px", () => {
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const reference = container.querySelector<HTMLElement>("#reference");
  const step = container.querySelector<HTMLElement>("#step");
  assert.exists(bridge);
  assert.exists(reference);
  assert.exists(step);
  if (!bridge || !reference || !step) return;
  const view = container.ownerDocument.defaultView!;
  const style = view.getComputedStyle(bridge);
  assert.equal(style.borderTopStyle, "solid");
  assert.equal(parseFloat(style.borderTopWidth) > 0, true);
  assert.equal(parseFloat(style.borderBottomWidth), 0);
  assert.equal(style.outlineStyle, "solid");
  assert.equal(parseFloat(style.outlineWidth) > 0, true);
  assert.equal(view.getComputedStyle(reference).borderTopStyle, "solid");
  const rise = (bridge.getBoundingClientRect().top - step.getBoundingClientRect().top);
  assert.equal(rise > 0 && rise < 20, true);
});

it("permits the specified bridge repairs and outline-only distractors", async () => {
  const response = await fetch("/game/levels/04-10-outline-illusion/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const selector of [".bridge", "#bridge"]) {
    for (const declaration of [
      "border-top: 0 solid #251d4b",
      "border-top: 3px solid #251d4b",
      "border: 3px solid #251d4b",
      "outline: 4px solid #ffdc61",
      "outline: 8px solid #ffdc61",
    ]) {
      assert.equal(findRestrictionViolations(level, { html: "", css: `${selector} { ${declaration}; }` }).length, 0);
    }
  }
  for (const css of [
    ".bridge { outline: none; }",
    ".bridge { border-top: 10px solid #251d4b; }",
    "#landing { border: 3px solid #251d4b; }",
    ".bridge { border-top: 3px solid #251d4b !important; }",
    "@media all { .bridge { border-top: 3px solid #251d4b; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

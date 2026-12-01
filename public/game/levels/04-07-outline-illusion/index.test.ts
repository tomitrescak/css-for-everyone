import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("gives the outlined bridge a non-zero solid top border", () => {
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const reference = container.querySelector<HTMLElement>("#reference");
  assert.exists(bridge);
  assert.exists(reference);
  if (!bridge || !reference) return;
  const view = container.ownerDocument.defaultView!;
  const bridgeStyle = view.getComputedStyle(bridge);
  const referenceStyle = view.getComputedStyle(reference);
  assert.equal(bridgeStyle.borderTopStyle, "solid");
  assert.equal(parseFloat(bridgeStyle.borderTopWidth) > 0, true);
  assert.equal(bridgeStyle.outlineStyle, "solid");
  assert.equal(referenceStyle.borderTopStyle, "solid");
});

it("restricts edits to the bridge border", async () => {
  const response = await fetch("/game/levels/04-07-outline-illusion/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const selector of [".bridge", "#bridge"]) {
    for (const declaration of ["border-top: 0 solid #251d4b", "border-top: 3px solid #251d4b", "border: 3px solid #251d4b"]) {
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

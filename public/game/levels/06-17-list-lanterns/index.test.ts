import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("supports the direct list bridge without supporting the outside decoy", () => {
  const list = container.querySelector<HTMLUListElement>("ul.lanterns");
  const bridge = list?.querySelector<HTMLElement>(":scope > li.bridge");
  const decoy = container.querySelector<HTMLElement>(".decoy.bridge");
  assert.exists(list);
  assert.exists(bridge);
  assert.exists(decoy);
  if (!list || !bridge || !decoy) return;
  assert.equal(list.contains(decoy), false);
  assert.equal(list.querySelectorAll(":scope > li.bridge").length, 1);
  assert.equal(container.querySelectorAll(".gem").length, 2);
  const view = container.ownerDocument.defaultView!;
  const bridgeStyle = view.getComputedStyle(bridge);
  const decoyStyle = view.getComputedStyle(decoy);
  assert.equal(bridgeStyle.borderTopStyle, "solid");
  assert.equal(parseFloat(bridgeStyle.borderTopWidth) > 0, true);
  assert.equal(decoyStyle.borderTopStyle, "none");
});

it("restricts selectors and declarations to the lesson", async () => {
  const response = await fetch("/game/levels/06-17-list-lanterns/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".bridge { border-top: 0; }",
    ".bridge { border-top: 3px solid; }",
    ".lanterns > .bridge { border-top: 3px solid; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".lanterns .bridge { border-top: 3px solid; }",
    ".decoy { border-top: 0; }",
    ".bridge { border: 0; }",
    ".bridge { border-top: 3px solid !important; }",
    ".bridge { border-top: var(--edge); }",
    "@media all { .bridge { border-top: 3px solid; } }",
    ".br\\idge { border-top: 3px solid; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

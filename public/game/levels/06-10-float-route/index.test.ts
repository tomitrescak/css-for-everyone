import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("floats the solid bridge between the fixed support and the gem landing", () => {
  const support = container.querySelector<HTMLElement>(".support");
  const bridge = container.querySelector<HTMLElement>(".bridge");
  const landing = container.querySelector<HTMLElement>("#landing");
  assert.exists(support);
  assert.exists(bridge);
  assert.exists(landing);
  if (!support || !bridge || !landing) return;
  const view = container.ownerDocument.defaultView!;
  const a = support.getBoundingClientRect();
  const b = bridge.getBoundingClientRect();
  const c = landing.getBoundingClientRect();
  const near = (x: number, y: number) => Math.abs(x - y) < 2;
  assert.equal(view.getComputedStyle(bridge).cssFloat, "right");
  assert.equal(view.getComputedStyle(support).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(bridge).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(landing).borderTopStyle, "solid");
  assert.equal(near(a.right, b.left) && near(b.right, c.left), true);
  assert.equal(near(a.top, b.top) && near(b.top, c.top), true);
});

it("allows only the bridge selector and three float values", async () => {
  const response = await fetch("/game/levels/06-10-float-route/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const value of ["left", "right", "none"]) {
    assert.equal(findRestrictionViolations(level, { html: "", css: `.bridge { float: ${value}; }` }).length, 0);
  }
  for (const css of [
    ".support { float: right; }",
    ".bridge { width: 200px; }",
    ".bridge { float: inline-end; }",
    ".bridge { float: right !important; }",
    ".bridge { float: var(--side); }",
    ".bridge { float: r\\69ght; }",
    "@media all { .bridge { float: right; } }",
    ".bridge { & { float: right; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

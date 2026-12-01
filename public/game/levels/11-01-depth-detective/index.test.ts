import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("repairs the flat bridge without giving the decoration a colliding border", () => {
  const bridge = container.querySelector<HTMLElement>(".bridge");
  const scene = container.querySelector<HTMLElement>(".scene");
  const panel = container.querySelector<HTMLElement>(".panel");
  const start = container.querySelector<HTMLElement>("#start");
  const gem = container.querySelector<HTMLElement>(".gem");
  const portal = container.querySelector<HTMLElement>("#portal");
  for (const element of [bridge, scene, panel, start, gem, portal]) assert.exists(element);
  if (!bridge || !scene || !panel || !start || !gem || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const bridgeStyle = view.getComputedStyle(bridge);
  assert.equal(bridgeStyle.borderTopStyle, "solid");
  assert.equal(Number.parseFloat(bridgeStyle.borderTopWidth) > 0, true);
  assert.equal(bridgeStyle.transform, "none");
  assert.equal(view.getComputedStyle(scene).perspective, "500px");
  assert.equal(view.getComputedStyle(panel).transform !== "none", true);
  for (const element of [scene, panel]) {
    const style = view.getComputedStyle(element);
    for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
      assert.equal(style[`border${side}Style`] === "solid" && Number.parseFloat(style[`border${side}Width`]) > 0, false);
    }
  }
  const near = (a: number, b: number) => Math.abs(a - b) < 1;
  const [a, b, c, d] = [start, bridge, gem, portal].map(element => element.getBoundingClientRect());
  assert.equal(near(a.right, b.left) && near(b.right, c.left) && near(c.right, d.left), true);
  assert.equal(near(a.top, b.top) && near(b.top, c.top) && near(c.top, d.top), true);
});

it("permits the starter, solid repair, and rule removal, but not unrelated edits", async () => {
  const response = await fetch("/game/levels/11-01-depth-detective/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of ["", ".bridge { border-style: none; }", ".bridge { border-style: solid; }"]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [".bridge { border-top-style: solid; }", ".panel { border-style: solid; }", ".bridge { transform: rotateY(30deg); }", "@media all { .bridge { border-style: solid; } }"]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

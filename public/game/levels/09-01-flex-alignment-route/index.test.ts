import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("aligns both solid bridge children with the reference and gem landing", () => {
  const route = container.querySelector<HTMLElement>(".route");
  const bridges = route?.querySelectorAll<HTMLElement>(":scope > .bridge");
  const reference = container.querySelector<HTMLElement>("#reference");
  const landing = container.querySelector<HTMLElement>("#landing");
  assert.exists(route);
  assert.exists(reference);
  assert.exists(landing);
  assert.equal(bridges?.length, 2);
  if (!route || !bridges || bridges.length !== 2 || !reference || !landing) return;
  const view = container.ownerDocument.defaultView!;
  const near = (a: number, b: number) => Math.abs(a - b) < 2;
  const [first, second] = Array.from(bridges);
  const a = first.getBoundingClientRect();
  const b = second.getBoundingClientRect();
  const before = reference.getBoundingClientRect();
  const after = landing.getBoundingClientRect();
  assert.equal(["flex-end", "flow-end"].includes(view.getComputedStyle(route).alignItems), true);
  assert.equal(view.getComputedStyle(first).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(second).borderTopStyle, "solid");
  assert.equal(near(before.right, a.left) && near(a.right, b.left) && near(b.right, after.left), true);
  assert.equal(near(before.top, a.top) && near(a.top, b.top) && near(b.top, after.top), true);
});

it("allows only the designated parent and alignment values", async () => {
  const response = await fetch("/game/levels/09-01-flex-alignment-route/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const value of ["flex-start", "center", "flex-end", "stretch"]) {
    assert.equal(findRestrictionViolations(level, { html: "", css: `.route { align-items: ${value}; }` }).length, 0);
  }
  for (const css of [
    ".route { width: 200px; }",
    ".route { margin: 0; }",
    ".route { align-items: end; }",
    ".bridge { align-items: flex-end; }",
    ".route { align-items: flex-end !important; }",
    "@media all { .route { align-items: flex-end; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

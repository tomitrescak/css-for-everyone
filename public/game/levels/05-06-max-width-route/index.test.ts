import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("caps the panel and joins the bridge to the gem landing", () => {
  const start = container.querySelector<HTMLElement>("#start");
  const route = container.querySelector<HTMLElement>(".route");
  const panel = container.querySelector<HTMLElement>("#panel");
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const landing = container.querySelector<HTMLElement>("#landing");
  const portal = container.querySelector<HTMLElement>("#portal");
  for (const element of [start, route, panel, bridge, landing, portal]) assert.exists(element);
  if (!start || !route || !panel || !bridge || !landing || !portal) return;
  const near = (a: number, b: number) => Math.abs(a - b) < 1;
  const view = container.ownerDocument.defaultView!;
  const s = start.getBoundingClientRect();
  const r = route.getBoundingClientRect();
  const p = panel.getBoundingClientRect();
  const b = bridge.getBoundingClientRect();
  const l = landing.getBoundingClientRect();
  const end = portal.getBoundingClientRect();
  assert.equal(near(r.width, 90), true);
  assert.equal(near(p.width, 90), true);
  assert.equal(near(b.width, 90), true);
  assert.equal(near(s.right, p.left), true);
  assert.equal(near(p.left, b.left), true);
  assert.equal(near(p.right, b.right), true);
  assert.equal(near(b.right, l.left), true);
  assert.equal(near(l.right, end.left), true);
  assert.equal(near(s.top, b.top) && near(b.top, l.top) && near(l.top, end.top), true);
  assert.equal(landing.classList.contains("gem"), true);
  for (const element of [start, bridge, landing, portal]) {
    assert.equal(view.getComputedStyle(element).borderTopStyle, "solid");
  }
});

it("permits only the designated panel maximums", async () => {
  const response = await fetch("/game/levels/05-06-max-width-route/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as CampaignLevel;
  for (const css of [
    ".panel { max-width: none; }",
    ".panel { max-width: 200px; }",
    ".panel { max-width: 100%; }",
    "#panel { max-width: 100%; }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  for (const css of [
    ".panel { width: 90px; }",
    ".panel { max-width: 90px; }",
    "#panel { max-width: 90px; }",
    ".panel { max-width: 0; }",
    ".bridge { max-width: 100%; }",
    ".panel { max-width: 100% !important; }",
    "@media all { .panel { max-width: 100%; } }",
    ".panel { .bridge { max-width: 100%; } }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
});

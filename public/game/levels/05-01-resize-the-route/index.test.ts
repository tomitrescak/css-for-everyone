import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations, measureCssBudget } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("meets the measured bridge and step geometry", () => {
  const start = container.querySelector<HTMLElement>("#start");
  const slot = container.querySelector<HTMLElement>(".slot");
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const step = container.querySelector<HTMLElement>("#step");
  const portal = container.querySelector<HTMLElement>("#portal");
  for (const element of [start, slot, bridge, step, portal]) assert.exists(element);
  if (!start || !slot || !bridge || !step || !portal) return;
  const near = (a: number, b: number) => Math.abs(a - b) < 1;
  const s = start.getBoundingClientRect();
  const t = slot.getBoundingClientRect();
  const b = bridge.getBoundingClientRect();
  const g = step.getBoundingClientRect();
  const p = portal.getBoundingClientRect();
  const view = container.ownerDocument.defaultView!;
  assert.equal(near(t.width, 240), true);
  assert.equal(near(b.width, 240), true);
  assert.equal(near(b.left, t.left), true);
  assert.equal(near(b.right, t.right), true);
  assert.equal(near(s.right, b.left), true);
  assert.equal(near(t.right, g.left), true);
  assert.equal(near(g.height, 40), true);
  assert.equal(near(b.top - g.top, 18), true);
  assert.equal(near(g.right, p.left), true);
  assert.equal(near(g.top, p.top), true);
  assert.equal(step.classList.contains("gem"), true);
  for (const element of [start, bridge, step, portal]) {
    assert.equal(view.getComputedStyle(element).borderTopStyle, "solid");
  }
  assert.equal(view.getComputedStyle(bridge).boxSizing, "border-box");
  assert.equal(view.getComputedStyle(step).boxSizing, "border-box");
});

it("accepts the stated alternatives and rejects unrelated edits", async () => {
  const response = await fetch("/game/levels/05-01-resize-the-route/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as CampaignLevel;
  for (const bridge of [".bridge", "#bridge"]) {
    for (const step of [".step", "#step"]) {
      for (const width of ["240px", "240.0px"]) {
        for (const height of ["40px", "40.0px"]) {
          const css = `${bridge} { width: ${width}; } ${step} { height: ${height}; }`;
          assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
          assert.equal(measureCssBudget(css).spent, 6);
        }
      }
    }
  }
  for (const css of [
    ".bridge { width: 240px !important; }",
    ".slot { width: 240px; }",
    ".step { height: 20px; }",
    ".bridge { position: relative; }",
    "@media all { .bridge { width: 240px; } }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
});

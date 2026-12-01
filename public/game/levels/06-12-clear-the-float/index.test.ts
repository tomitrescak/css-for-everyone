import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("clears the left float and lowers the solid landing beneath the ceiling", () => {
  const cue = container.querySelector<HTMLElement>(".float-cue");
  const landing = container.querySelector<HTMLElement>(".landing");
  const ceiling = container.querySelector<HTMLElement>(".ceiling");
  const portal = container.querySelector<HTMLElement>("#portal");
  assert.exists(cue);
  assert.exists(landing);
  assert.exists(ceiling);
  assert.exists(portal);
  if (!cue || !landing || !ceiling || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const a = cue.getBoundingClientRect();
  const b = landing.getBoundingClientRect();
  const c = ceiling.getBoundingClientRect();
  const d = portal.getBoundingClientRect();
  const near = (x: number, y: number) => Math.abs(x - y) < 2;
  assert.equal(view.getComputedStyle(cue).cssFloat, "left");
  assert.equal(["left", "both"].includes(view.getComputedStyle(landing).clear), true);
  assert.equal(view.getComputedStyle(landing).borderTopStyle, "solid");
  assert.equal(near(b.top, a.bottom) && near(b.top, d.top), true);
  assert.equal(b.top - c.bottom >= 60, true);
});

it("allows only the landing selector and four clear values", async () => {
  const response = await fetch("/game/levels/06-12-clear-the-float/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const value of ["none", "left", "right", "both"]) {
    assert.equal(findRestrictionViolations(level, { html: "", css: `.landing { clear: ${value}; }` }).length, 0);
  }
  for (const css of [
    ".float-cue { clear: left; }",
    ".landing { float: none; }",
    ".landing { clear: inherit; }",
    ".landing { clear: left !important; }",
    ".landing { clear: var(--side); }",
    ".landing { clear: l\\65ft; }",
    "@media all { .landing { clear: left; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

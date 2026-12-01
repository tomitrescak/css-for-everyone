import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("joins all three solid page platforms between the start and portal", () => {
  const train = container.querySelector<HTMLElement>(".train");
  const pages = train?.querySelectorAll<HTMLElement>(":scope > .page");
  const start = container.querySelector<HTMLElement>("#start");
  const portal = container.querySelector<HTMLElement>("#portal");
  assert.exists(train);
  assert.exists(start);
  assert.exists(portal);
  assert.equal(pages?.length, 3);
  if (!train || !pages || pages.length !== 3 || !start || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const items = [start, ...Array.from(pages), portal];
  assert.equal(view.getComputedStyle(train).display, "flex");
  assert.equal(parseFloat(view.getComputedStyle(train).columnGap), 0);
  assert.equal(pages[1].classList.contains("gem"), true);
  for (const item of items) {
    assert.equal(view.getComputedStyle(item).borderTopStyle, "solid");
  }
  for (let index = 0; index < items.length - 1; index += 1) {
    const before = items[index].getBoundingClientRect();
    const after = items[index + 1].getBoundingClientRect();
    assert.equal(Math.abs(before.right - after.left) < 2, true);
    assert.equal(Math.abs(before.top - after.top) < 2, true);
  }
});

it("allows only the designated selector and exact gap values", async () => {
  const response = await fetch("/game/levels/09-04-page-button-train/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".train { gap: 80px; }",
    ".train { gap: 0; }",
    ".train { gap: 0px; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".train { gap: var(--missing); }",
    ".train { gap: 0 0; }",
    ".train { gap: 0 !important; }",
    ".train { width: 80px; }",
    ".page { gap: 0; }",
    "@media all { .train { gap: 0; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

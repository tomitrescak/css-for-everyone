import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("shortens the picture without changing its natural proportions", () => {
  const picture = container.querySelector<HTMLImageElement>(".photo");
  const carrier = container.querySelector<HTMLElement>(".carrier");
  const start = container.querySelector<HTMLElement>("#start");
  const landing = container.querySelector<HTMLElement>("#landing");
  assert.exists(picture);
  assert.exists(carrier);
  assert.exists(start);
  assert.exists(landing);
  if (!picture || !carrier || !start || !landing) return;

  const view = container.ownerDocument.defaultView!;
  const photo = picture.getBoundingClientRect();
  const frame = carrier.getBoundingClientRect();
  const source = start.getBoundingClientRect();
  const target = landing.getBoundingClientRect();
  const style = view.getComputedStyle(picture);
  assert.equal(picture.complete && picture.naturalWidth === 300 && picture.naturalHeight === 150, true);
  assert.equal(photo.height === 20 || photo.height === 30, true);
  assert.equal(Math.abs(photo.width / photo.height - picture.naturalWidth / picture.naturalHeight) < 0.02, true);
  assert.equal(style.display, "block");
  assert.equal(view.getComputedStyle(carrier).borderTopStyle, "solid");
  assert.equal(source.top - frame.top > 0 && source.top - frame.top <= 20, true);
  assert.equal(Math.abs(source.right - frame.left) < 1, true);
  assert.equal(Math.abs(frame.right - target.left) < 1, true);
});

it("permits only the four picture heights", async () => {
  const response = await fetch("/game/levels/07-02-picture-frame-lift/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as CampaignLevel;
  for (const height of [80, 40, 30, 20]) {
    assert.equal(findRestrictionViolations(level, { html: "", css: `.photo { height: ${height}px; }` }).length, 0);
  }
  for (const css of [
    ".photo { width: 60px; }",
    ".photo { height: 10px; }",
    ".carrier { height: 30px; }",
    ".photo { height: 30px !important; }",
    "@media all { .photo { height: 30px; } }",
    ".photo { height: var(--missing); }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

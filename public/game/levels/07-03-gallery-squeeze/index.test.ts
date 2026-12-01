import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("fits the picture to its carrier without distorting it", () => {
  const picture = container.querySelector<HTMLImageElement>(".photo");
  const gallery = container.querySelector<HTMLElement>(".gallery");
  const landing = container.querySelector<HTMLElement>("#landing");
  const portal = container.querySelector<HTMLElement>("#portal");
  assert.exists(picture);
  assert.exists(gallery);
  assert.exists(landing);
  assert.exists(portal);
  if (!picture || !gallery || !landing || !portal) return;

  const view = container.ownerDocument.defaultView!;
  const image = picture.getBoundingClientRect();
  const carrier = gallery.getBoundingClientRect();
  const target = landing.getBoundingClientRect();
  const destination = portal.getBoundingClientRect();
  const tolerance = 2;
  assert.equal(picture.complete && picture.naturalWidth > 0 && picture.naturalHeight > 0, true);
  assert.equal(view.getComputedStyle(picture).maxWidth, "100%");
  assert.equal(Math.abs(image.width - carrier.width) < tolerance, true);
  assert.equal(Math.abs(image.width / image.height - picture.naturalWidth / picture.naturalHeight) < 0.02, true);
  assert.equal(view.getComputedStyle(gallery).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(landing).borderTopStyle, "solid");
  assert.equal(Math.abs(target.left - carrier.right) < tolerance, true);
  assert.equal(Math.abs(destination.left - target.right) < tolerance, true);
});

it("restricts edits to the picture's proportional maximum", async () => {
  const response = await fetch("/game/levels/07-03-gallery-squeeze/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".photo { height: auto; }",
    ".photo { height: auto; max-width: 100%; }",
    ".photo { max-width: 100%; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".photo { width: 100px; }",
    ".photo { max-width: 80%; }",
    ".photo { height: 10px; }",
    ".gallery { max-width: 100%; }",
    ".photo { max-width: 100% !important; }",
    "@media all { .photo { max-width: 100%; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});

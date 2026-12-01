import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("pairs both intended teleport endpoints while keeping the decoy different", () => {
  const start = container.querySelector<HTMLElement>('[data-route="start-link"]');
  const end = container.querySelector<HTMLElement>('[data-route="arrival-link"]');
  const decoy = container.querySelector<HTMLElement>('[data-route="decoy-loop"]');
  assert.exists(start);
  assert.exists(end);
  assert.exists(decoy);
  if (!start || !end || !decoy) return;

  const view = start.ownerDocument.defaultView!;
  assert.equal(view.getComputedStyle(start).backgroundColor, "rgb(240, 138, 36)");
  assert.equal(view.getComputedStyle(end).backgroundColor, "rgb(240, 138, 36)");
  assert.equal(view.getComputedStyle(decoy).backgroundColor, "rgb(116, 70, 168)");
  assert.equal(view.getComputedStyle(end).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(decoy).position, "absolute");
  assert.equal(view.getComputedStyle(decoy).left, "500px");
  assert.equal(view.getComputedStyle(decoy).top, "180px");
});

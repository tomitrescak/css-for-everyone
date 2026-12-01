import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("pairs the launch with Music and gives the crossing a solid top", () => {
  const launch = container.querySelector<HTMLElement>(".teleport.start.launch");
  const ends = Array.from(container.querySelectorAll<HTMLElement>(".teleport.end"));
  const crossing = container.querySelector<HTMLElement>(".crossing");
  const music = ends.find((end) => end.getAttribute("aria-label")?.startsWith("Music station"));
  assert.exists(launch);
  assert.exists(crossing);
  assert.exists(music);
  assert.equal(ends.length, 2);
  if (!launch || !crossing || !music) return;

  const view = launch.ownerDocument.defaultView!;
  const color = (element: HTMLElement) => view.getComputedStyle(element).backgroundColor;
  assert.equal([launch, ...ends].every((endpoint) => !endpoint.hasAttribute("data-color")), true);
  assert.equal(color(launch) !== "rgba(0, 0, 0, 0)", true);
  assert.equal(ends.filter((end) => color(end) === color(launch)).length, 1);
  assert.equal(color(launch), color(music));
  assert.equal(music.classList.contains("ground"), true);
  const endStyle = view.getComputedStyle(music);
  assert.equal(endStyle.borderTopStyle, "solid");
  assert.equal(Number.parseFloat(endStyle.borderTopWidth) > 0, true);
  const crossingStyle = view.getComputedStyle(crossing);
  assert.equal(crossingStyle.borderTopStyle, "solid");
  assert.equal(Number.parseFloat(crossingStyle.borderTopWidth) > 0, true);
});

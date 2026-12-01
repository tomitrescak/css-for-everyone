import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

// Preview scaling can produce small fractional-pixel rounding differences.
const near = (actual: number, expected: number) =>
  assert.equal(Math.abs(actual - expected) <= 0.5, true);

it("makes the three launch grounds brown and leaves the landings purple", () => {
  const sections = container.querySelectorAll<HTMLElement>("main.level > section");
  assert.equal(sections.length, 3);
  if (sections.length !== 3) return;

  const scale = sections[0].getBoundingClientRect().width / 260;
  assert.equal(scale > 0, true);
  if (scale <= 0) return;

  const gems = container.querySelectorAll<HTMLElement>("main.level > .tile.gem");
  assert.equal(gems.length, 3);
  gems.forEach((gem) => {
    assert.exists(gem.querySelector(".pickup"));
    assert.exists(gem.querySelector(".block.ground"));
    near(gem.getBoundingClientRect().width / scale, 50);
  });

  sections.forEach((section) => {
    const grounds = section.querySelectorAll<HTMLElement>(".block.ground");
    const gap = section.querySelector<HTMLElement>(".spacer");
    assert.equal(grounds.length, 2);
    assert.exists(gap);
    if (grounds.length !== 2 || !gap) return;
    const [launch, landing] = grounds;
    const view = section.ownerDocument.defaultView!;
    assert.equal(view.getComputedStyle(section).borderTopStyle, "none");
    assert.equal(view.getComputedStyle(gap).borderTopStyle, "none");
    section.querySelectorAll<HTMLElement>(".tile").forEach((tile) => {
      assert.equal(view.getComputedStyle(tile).borderTopStyle, "none");
    });
    assert.equal(view.getComputedStyle(launch).backgroundColor, "rgb(139, 90, 43)");
    assert.equal(view.getComputedStyle(landing).backgroundColor, "rgb(102, 82, 165)");
    const launchRect = launch.getBoundingClientRect();
    const gapRect = gap.getBoundingClientRect();
    const landingRect = landing.getBoundingClientRect();
    near(launchRect.width / scale, 75);
    near(gapRect.width / scale, 110);
    near(landingRect.width / scale, 75);
    near((launchRect.right - gapRect.left) / scale, 0);
    near((gapRect.right - landingRect.left) / scale, 0);
    near((launchRect.top - landingRect.top) / scale, 0);
  });
});

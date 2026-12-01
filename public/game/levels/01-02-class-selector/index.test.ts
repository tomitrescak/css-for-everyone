import { it, assert } from "skillpies-testing";
import { container } from "dom-testing";

it("supports a flat crossing on both platforms", () => {
  const platforms = Array.from(container.querySelectorAll("main.level > .platform"));
  assert.equal(platforms.length, 2);
  const view = platforms[0].ownerDocument.defaultView;
  const first = platforms[0].getBoundingClientRect();
  const second = platforms[1].getBoundingClientRect();
  assert.equal(first.right, second.left);
  assert.equal(first.top, second.top);
  for (const platform of platforms) {
    const style = view.getComputedStyle(platform);
    assert.equal(style.borderTopStyle, "solid");
    assert.equal(Number.parseFloat(style.borderTopWidth) > 0, true);
  }
});

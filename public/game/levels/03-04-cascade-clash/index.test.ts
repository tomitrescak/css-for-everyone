import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("makes both differently typed bridges solid and leaves the hatched barrier passable", () => {
  const bridges = container.querySelectorAll<HTMLElement>(".bridge");
  const decoy = container.querySelector<HTMLElement>(".decoy");
  const barrier = container.querySelector<HTMLElement>(".barrier");
  assert.equal(bridges.length, 2);
  assert.equal(bridges[0]?.tagName.toLowerCase(), "div");
  assert.equal(bridges[1]?.tagName.toLowerCase(), "section");
  assert.exists(decoy);
  assert.exists(barrier);
  if (!decoy || !barrier) return;
  const view = decoy.ownerDocument.defaultView!;
  for (const bridge of bridges) {
    const bridgeStyle = view.getComputedStyle(bridge);
    assert.equal(bridgeStyle.borderTopStyle, "solid");
    // Scaled preview iframes can report fractional CSS pixels for a 3px border.
    const width = Number.parseFloat(bridgeStyle.borderTopWidth);
    assert.equal(width > 2 && width <= 3, true);
  }
  assert.equal(view.getComputedStyle(decoy).borderTopStyle, "solid");
  assert.equal(barrier.tagName.toLowerCase(), "aside");
  assert.equal(barrier.classList.contains("block"), true);
  assert.equal(barrier.classList.contains("xxl"), true);
  const barrierStyle = view.getComputedStyle(barrier);
  assert.equal(barrierStyle.borderTopStyle, "dashed");
  assert.equal(barrierStyle.visibility, "visible");
  assert.equal(barrierStyle.backgroundImage.startsWith("repeating-linear-gradient"), true);
});

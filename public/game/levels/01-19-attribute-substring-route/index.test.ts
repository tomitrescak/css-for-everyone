import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("hides both substring-marked spikes without hiding the middle ground", () => {
  const first = container.querySelector<HTMLElement>('[data-route="east-trap-open"]');
  const second = container.querySelector<HTMLElement>('[data-route="west-trap-close"]');
  const ground = container.querySelector<HTMLElement>('[data-route="middle-stone"]');
  assert.exists(first);
  assert.exists(second);
  assert.exists(ground);
  if (!first || !second || !ground) return;

  const view = ground.ownerDocument.defaultView!;
  assert.equal(view.getComputedStyle(first).display, "none");
  assert.equal(view.getComputedStyle(second).display, "none");
  const style = view.getComputedStyle(ground);
  assert.equal(style.display, "block");
  assert.equal(style.borderTopStyle, "solid");
  assert.equal(ground.getBoundingClientRect().width, 220);
});

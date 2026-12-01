import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

const pseudo = (element: Element) =>
  element.ownerDocument.defaultView!.getComputedStyle(element, "::before");

it("lowers the automatic spikes below the walking surface during the animation", () => {
  const block = container.querySelector<HTMLElement>(".automatic")!;
  const animation = block
    .getAnimations({ subtree: false })
    .find((item) => (item as CSSAnimation).animationName === "spikes-cycle")!;
  const previousTime = animation.currentTime;
  const wasRunning = animation.playState === "running";
  const { delay, duration } = animation.effect!.getComputedTiming();
  const cycleStart = delay + Number(duration);
  try {
    animation.pause();
    animation.currentTime = cycleStart + 750;
    assert.equal(new DOMMatrixReadOnly(pseudo(block).transform).m42, 0);
    animation.currentTime = cycleStart + 1500;
    assert.equal(Math.round(new DOMMatrixReadOnly(pseudo(block).transform).m42), 19);
  } finally {
    animation.currentTime = previousTime;
    if (wasRunning) animation.play();
  }
});

it("keeps both manual spikes disarmed while the switch has focus", () => {
  const button = container.querySelector<HTMLButtonElement>(".switch")!;
  const traps = container.querySelectorAll(".spikes:not(.automatic)");
  assert.equal(traps.length, 2);
  try {
    button.focus({ preventScroll: true });
    for (const trap of traps) assert.equal(pseudo(trap).display, "none");
  } finally {
    button.blur();
  }
});

it("keeps every spike block a whole number of 40px sprite tiles wide", () => {
  assert.equal(container.querySelector(".teleport"), null);
  for (const block of container.querySelectorAll<HTMLElement>(".spikes")) {
    assert.equal(Math.round(block.getBoundingClientRect().width) % 40, 0);
  }
});

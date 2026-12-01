import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("preserves both cards, button labels and native buttons", () => {
  const cards = container.querySelectorAll(".card");
  const buttons = container.querySelectorAll<HTMLButtonElement>(".action");
  assert.equal(cards.length, 2);
  assert.equal(buttons.length, 2);
  assert.equal(buttons[0].textContent?.trim(), "Join the walk");
  assert.equal(buttons[1].textContent?.trim(), "See the music");
  for (const button of buttons) assert.equal(button.type, "button");
});

it("rounds every card and button to the requested radius", () => {
  const view = container.ownerDocument.defaultView!;
  for (const element of Array.from(container.querySelectorAll(".card"))) {
    const style = view.getComputedStyle(element);
    for (const radius of [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius]) assert.equal(radius, "12px");
  }
  for (const element of Array.from(container.querySelectorAll(".action"))) {
    const style = view.getComputedStyle(element);
    for (const radius of [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius]) assert.equal(radius, "6px");
  }
});

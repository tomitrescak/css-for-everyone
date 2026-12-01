import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("widens the solid bridge with padding and reduces the portal's outside margin", () => {
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const portal = container.querySelector<HTMLElement>("#portal");
  const landing = container.querySelector<HTMLElement>("#landing");
  assert.exists(bridge);
  assert.exists(portal);
  assert.exists(landing);
  if (!bridge || !portal || !landing) return;

  const view = container.ownerDocument.defaultView!;
  const style = view.getComputedStyle(bridge);
  const portalStyle = view.getComputedStyle(portal);
  const horizontalPadding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
  const width = bridge.getBoundingClientRect().width;
  assert.equal(style.borderTopStyle, "solid");
  assert.equal(horizontalPadding > 0, true);
  assert.equal(width > 36, true);
  assert.equal(parseFloat(portalStyle.marginLeft) < 80, true);
  assert.equal(portal.getBoundingClientRect().left - landing.getBoundingClientRect().right < 80, true);
});

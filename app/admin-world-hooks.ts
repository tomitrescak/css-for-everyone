import { type CssDeclaration, readSetComputedStyles } from "./world-computed-css";

export function adminWorldElements(root: Element) {
  return Array.from(root.querySelectorAll<HTMLElement>("*")).filter(
    (element): element is HTMLElement =>
      element.namespaceURI === "http://www.w3.org/1999/xhtml" &&
      !element.matches("style, script, template, .tile-label, #kill-zone"),
  );
}

export type AdminWorldMove = { from: number; to: number; after: boolean };
const TILE_SIZES = ["xxs", "xs", "s", "m", "l", "xl", "xxl"];

export type AdminWorldSelection = {
  index: number;
  tagName: string;
  id: string;
  className: string;
  style: string;
  src: string;
  text: string;
  outerHTML: string;
  computed: CssDeclaration[];
  parentClass: string;
  size: string;
};

export type AdminWorldHooks = {
  selectedIndex: number | null;
  highlightSelector?: string | null;
  highlightIndexes?: readonly number[];
  onSelect: (selection: AdminWorldSelection | null) => void;
  onReorder: (move: AdminWorldMove) => void;
};

const ADMIN_TILE_CSS = `
  .adminSelectable { cursor:crosshair; pointer-events:auto !important; transition:filter .16s ease, opacity .16s ease; }
  .adminCodeMatch { outline:2px dashed #ff3030 !important; outline-offset:3px; filter:drop-shadow(0 0 7px #ff303099); }
  .adminSelected { outline:2px solid #49d4ff !important; outline-offset:2px; filter:drop-shadow(0 0 7px #49d4ff99); }
  .adminDropTarget { outline:2px dashed #ffe574 !important; outline-offset:3px; }
  .adminDragging { opacity:.72 !important; filter:drop-shadow(0 8px 12px #06101ecc); z-index:9999 !important; }
`;

export function installAdminWorldHooks(
  document: Document,
  items: HTMLElement[],
  config: AdminWorldHooks,
  refreshSelection = false,
) {
  const root = document.querySelector<HTMLElement>("main.level");
  const view = document.defaultView;
  if (!root || !view) return () => {};
  const style = document.createElement("style");
  style.dataset.adminWorldHooks = "true";
  style.textContent = ADMIN_TILE_CSS;
  document.head.append(style);

  const clean = (element: HTMLElement) => {
    const copy = element.cloneNode(true) as HTMLElement;
    copy.querySelectorAll<HTMLElement>("[data-admin-index]").forEach((node) => node.removeAttribute("data-admin-index"));
    copy.querySelectorAll<HTMLElement>(".adminSelectable,.adminSelected,.adminCodeMatch,.adminDropTarget,.adminDragging")
      .forEach((node) => node.classList.remove("adminSelectable", "adminSelected", "adminCodeMatch", "adminDropTarget", "adminDragging"));
    copy.removeAttribute("data-admin-index");
    copy.classList.remove("adminSelectable", "adminSelected", "adminCodeMatch", "adminDropTarget", "adminDragging");
    return copy;
  };
  const makeSelection = (element: HTMLElement): AdminWorldSelection => {
    const index = items.indexOf(element);
    const dimensionElement = element.matches(".block,.spacer") ? element : element.querySelector<HTMLElement>(".block");
    const size = dimensionElement ? TILE_SIZES.find((name) => dimensionElement.classList.contains(name)) ?? "m" : "";
    const cleanElement = clean(element);
    return {
      index,
      tagName: element.tagName.toLowerCase(),
      id: element.id,
      className: cleanElement.className,
      style: element.getAttribute("style") ?? "",
      src: (cleanElement.matches("img") ? cleanElement : cleanElement.querySelector("img"))?.getAttribute("src") ?? "",
      text: cleanElement.querySelector(":scope > .tile-label")?.textContent ?? directTileText(cleanElement),
      outerHTML: cleanElement.outerHTML,
      parentClass: element.parentElement?.className ?? "",
      size,
      computed: readSetComputedStyles(element),
    };
  };
  const mark = () => {
    root
      .querySelectorAll<HTMLElement>(".adminCodeMatch")
      .forEach((node) => node.classList.remove("adminCodeMatch"));
    const matchedTiles = new Set(config.highlightIndexes ?? []);
    if (config.highlightSelector) {
      for (const [index, element] of items.entries()) {
        try {
          if (!element.matches(config.highlightSelector)) continue;
        } catch (error) {
          if (
            error instanceof view.DOMException &&
            error.name === "SyntaxError"
          )
            continue;
          throw error;
        }
        matchedTiles.add(index);
      }
    }
    items.forEach((node, index) => {
      node.dataset.adminIndex = String(index);
      node.classList.add("adminSelectable");
      node.classList.toggle("adminSelected", index === config.selectedIndex);
      node.classList.toggle("adminCodeMatch", matchedTiles.has(index));
    });
  };
  mark();
  if (refreshSelection && config.selectedIndex !== null) {
    const selected = items[config.selectedIndex];
    config.onSelect(selected ? makeSelection(selected) : null);
  }

  let drag: {
    element: HTMLElement;
    parent: HTMLElement;
    pointerId: number;
    startX: number;
    startY: number;
    target: HTMLElement | null;
    after: boolean;
    dragging: boolean;
  } | null = null;

  const selectAt = (target: EventTarget | null) => {
    const element = target instanceof view.Element ? target.closest<HTMLElement>("[data-admin-index]") : null;
    items.forEach((node) => node.classList.toggle("adminSelected", node === element));
    config.onSelect(element ? makeSelection(element) : null);
  };
  const onClick = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };
  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const target = event.target;
    const element = target instanceof view.Element
      ? target.closest<HTMLElement>("main.level > [data-admin-index]:not(.path), .path > [data-admin-index]:not(.path)")
      : null;
    if (!element) return;
    const parent = element.parentElement;
    if (!parent || !(parent.classList.contains("path") || parent.matches("main.level"))) return;
    drag = {
      element,
      parent,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      target: null,
      after: false,
      dragging: false,
    };
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.dragging && Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy)) {
      drag.dragging = true;
      drag.element.setPointerCapture(event.pointerId);
      drag.element.classList.add("adminDragging");
    }
    if (!drag.dragging) return;
    event.preventDefault();
    const siblings = items.filter((node) => node !== drag?.element && node.parentElement === drag?.parent && !node.matches(".path"));
    const midpoint = (node: HTMLElement) => {
      const rect = node.getBoundingClientRect();
      return rect.left + rect.width / 2;
    };
    const target = siblings.find((node) => event.clientX < midpoint(node)) ?? siblings.at(-1);
    if (!target) return;
    drag.parent.querySelectorAll<HTMLElement>(":scope > .adminDropTarget").forEach((node) => node.classList.remove("adminDropTarget"));
    target.classList.add("adminDropTarget");
    drag.target = target;
    drag.after = event.clientX >= midpoint(target);
  };
  const onPointerUp = (event: PointerEvent) => {
    if (event.button !== 0 && event.type !== "pointercancel") return;
    if (!drag || event.pointerId !== drag.pointerId) {
      if (event.type === "pointerup") selectAt(event.target);
      return;
    }
    const state = drag;
    drag = null;
    state.element.classList.remove("adminDragging");
    state.parent.querySelectorAll<HTMLElement>(":scope > .adminDropTarget").forEach((node) => node.classList.remove("adminDropTarget"));
    if (event.type !== "pointerup") return;
    if (!state.dragging) {
      selectAt(event.target);
    } else if (state.target) {
      config.onReorder({ from: items.indexOf(state.element), to: items.indexOf(state.target), after: state.after });
    }
  };

  const preventNativeDrag = (event: DragEvent) => {
    if (event.target instanceof view.Element && root.contains(event.target)) event.preventDefault();
  };
  document.addEventListener("dragstart", preventNativeDrag, true);
  document.addEventListener("click", onClick, true);
  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("pointermove", onPointerMove, true);
  document.addEventListener("pointerup", onPointerUp, true);
  document.addEventListener("pointercancel", onPointerUp, true);

  return () => {
    document.removeEventListener("dragstart", preventNativeDrag, true);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("pointerdown", onPointerDown, true);
    document.removeEventListener("pointermove", onPointerMove, true);
    document.removeEventListener("pointerup", onPointerUp, true);
    document.removeEventListener("pointercancel", onPointerUp, true);
    style.remove();
  };
}

export function directTileText(element: HTMLElement) {
  return Array.from(element.childNodes).filter((node) => node.nodeType === 3 && node.textContent?.trim())
    .map((node) => node.textContent ?? "").join("");
}

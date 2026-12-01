export const MAXIMIZE_EVENT = "gem-runner-maximize";
const KEY = "gem-player-maximized";

export function readMaximized() {
  return typeof window !== "undefined" && window.localStorage.getItem(KEY) === "1";
}

export function writeMaximized(value: boolean) {
  window.localStorage.setItem(KEY, value ? "1" : "0");
  window.dispatchEvent(new Event(MAXIMIZE_EVENT));
}

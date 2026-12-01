// Browser probe: use registered public files when available; otherwise
// fulfill the campaign entry and level assets from memory without writing them.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const base = process.env.GEM_RUNNER_BASE_URL ?? "http://localhost:31875";
const here = path.dirname(fileURLToPath(import.meta.url));
const id = "05-05-percentage-platform";
const names = ["level.yaml", "index.html", "index.css", "solution.css", "system.css",
  "objective.en-US.md", "tutorial.en-US.md"];
const assets = Object.fromEntries(await Promise.all(
  names.map(async (name) => [name, await readFile(path.join(here, name), "utf8")]),
));
const indexResponse = await fetch(`${base}/game/levels/levels.en-US.json`);
assert.equal(indexResponse.ok, true, "Task server must serve the active index.");
const index = await indexResponse.json();
const world = index.worlds.find((entry) => entry.id === "sizing-and-controls");
assert.ok(world);
const registered = world.levels.some((entry) => entry.id === id);
if (registered) {
  for (const name of names) {
    const response = await fetch(`${base}/game/levels/${id}/${name}`);
    assert.equal(response.ok, true, `Registered asset missing: ${name}`);
    assert.equal(await response.text(), assets[name], `Registered asset differs: ${name}`);
  }
} else {
  world.levels.push({ id, name: "Percentage Platform", shortDescription: "Fill the bridge.", kind: "runner", version: "1" });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const profile = await mkdtemp(path.join(tmpdir(), "percentage-platform-decks-"));
const chrome = spawn(process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0",
  `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });
let socket;
try {
  let port = 0;
  for (let i = 0; i < 120 && !port; i++) {
    try { port = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]); }
    catch { await sleep(100); }
  }
  assert.ok(port, "Chrome did not expose a debug port.");
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let nextId = 0;
  const pending = new Map();
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
    pending.set(id, { resolve, reject, timeout });
    socket.send(JSON.stringify({ id, method, params }));
  });
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id && pending.has(message.id)) {
      const request = pending.get(message.id);
      pending.delete(message.id);
      clearTimeout(request.timeout);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    }
    if (message.method !== "Fetch.requestPaused") return;
    const { request, requestId } = message.params;
    const pathname = new URL(request.url).pathname;
    const name = pathname.split("/").at(-1);
    const isIndex = !registered && pathname === "/game/levels/levels.en-US.json";
    const isAsset = !registered && pathname.startsWith(`/game/levels/${id}/`) && Object.hasOwn(assets, name);
    if (!isIndex && !isAsset) {
      void send("Fetch.continueRequest", { requestId });
      return;
    }
    const type = isIndex ? "application/json" : name.endsWith(".yaml") ? "text/yaml"
      : name.endsWith(".html") ? "text/html" : name.endsWith(".css") ? "text/css" : "text/plain";
    void send("Fetch.fulfillRequest", {
      requestId, responseCode: 200,
      responseHeaders: [{ name: "Content-Type", value: `${type}; charset=utf-8` }],
      body: Buffer.from(isIndex ? JSON.stringify(index) : assets[name]).toString("base64"),
    });
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Fetch.enable", { patterns: [
    { urlPattern: "*levels.en-US.json*", requestStage: "Request" },
    { urlPattern: `*${id}/*`, requestStage: "Request" },
  ] });
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  await send("Page.navigate", { url: `${base}/` });
  await sleep(1500);
  await evaluate(`localStorage.setItem("gem-runner-player-preferences-v1", ${JSON.stringify(JSON.stringify({ name: "", showTutorials: false, gameSpeed: 1 }))})`);
  await send("Page.navigate", { url: `${base}/gem-runner/en-US/sizing-and-controls/${id}/?deckProbe=1` });
  let ready = false;
  for (let i = 0; i < 120 && !ready; i++) {
    ready = await evaluate(`!![...document.querySelectorAll("iframe")].find(x => x.title === "Percentage Platform rendered level")?.contentDocument?.querySelector("#bridge")`);
    if (!ready) await sleep(250);
  }
  assert.equal(ready, true, "Level iframe did not load.");
  await sleep(500);
  // Run the hosted test's geometry case with lightweight local assert/it
  // adapters. The hosted test runner itself is not part of this repository.
  const testSource = await readFile(path.join(here, "index.test.ts"), "utf8");
  const geometrySource = testSource.slice(0, testSource.indexOf('it("accepts only'))
    .replace(/^import.*\n/gm, "");
  const geometryJs = stripTypeScriptTypes(geometrySource);
  const geometryCheck = `(() => {
    const container = [...document.querySelectorAll("iframe")]
      .find(x => x.title === "Percentage Platform rendered level").contentDocument.body;
    const failures = [];
    const assert = { exists(value) { if (!value) failures.push("missing element"); },
      equal(actual, expected) { if (actual !== expected) failures.push({ actual, expected }); } };
    const it = (_name, test) => test();
    ${geometryJs}
    return failures;
  })()`;
  const starterCheck = await evaluate(geometryCheck);
  assert.ok(starterCheck.length > 0, "Geometry completion check must fail on the starter.");
  await evaluate(`(() => {
    const doc = [...document.querySelectorAll("iframe")]
      .find(x => x.title === "Percentage Platform rendered level").contentDocument;
    const style = doc.createElement("style");
    style.id = "percentage-check-only";
    style.textContent = ".bridge { width: 100%; }";
    doc.head.appendChild(style);
  })()`);
  const solutionCheck = await evaluate(geometryCheck);
  assert.deepEqual(solutionCheck, [], "Geometry completion check must pass on the solution.");
  await evaluate(`(() => {
    const doc = [...document.querySelectorAll("iframe")]
      .find(x => x.title === "Percentage Platform rendered level").contentDocument;
    doc.querySelector("#percentage-check-only").remove();
  })()`);
  console.log("Geometry completion check verified", JSON.stringify({ registered, starterFailures: starterCheck.length, solutionFailures: solutionCheck.length }));
  const selectTab = async (label) => {
    await evaluate(`(() => { const b = [...document.querySelectorAll("button")].find(x => x.innerText.trim() === ${JSON.stringify(label)}); if (!b) throw Error("Missing tab"); b.click(); })()`);
    await sleep(1800);
  };
  const state = () => evaluate(`(() => {
    const root = document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot;
    const sections = [...(root?.querySelectorAll(".slides > section") ?? [])];
    const active = sections.find(x => x.classList.contains("present"));
    const answer = active?.querySelector(".qa.answer.fragment");
    return { count: sections.length, index: sections.indexOf(active),
      title: active?.querySelector("h1,h2,h3")?.textContent?.trim(),
      answerVisible: answer?.classList.contains("visible") ?? null,
      clientHeight: active?.clientHeight, scrollHeight: active?.scrollHeight };
  })()`);
  const next = async () => {
    await evaluate(`document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot?.querySelector(".navigate-right")?.click()`);
    await sleep(250);
  };
  await selectTab("Tutorial");
  let slide = await state();
  assert.equal(slide.count, 6, JSON.stringify(slide));
  let prediction = false, preview = false;
  const layouts = [];
  for (let i = 0; i < 24; i++) {
    slide = await state();
    layouts.push(slide);
    assert.ok(slide.clientHeight > 0 && slide.scrollHeight <= slide.clientHeight + 1, JSON.stringify(slide));
    if (slide.title === "Predict" && !prediction) {
      assert.equal(slide.answerVisible, false);
      await next();
      assert.equal((await state()).answerVisible, true);
      prediction = true;
    }
    if (slide.title === "Observe") {
      const dimensions = await evaluate(`(() => {
        const root = document.querySelector(".presentationPreview").firstElementChild.shadowRoot;
        return [...root.querySelectorAll(".rendered-result .frame")].map(x => ({
          parent: getComputedStyle(x).width, child: getComputedStyle(x.querySelector(".piece")).width
        }));
      })()`);
      assert.deepEqual(dimensions, [{ parent: "200px", child: "50px" }, { parent: "320px", child: "80px" }]);
      preview = true;
    }
    if (slide.index === 5) break;
    await next();
  }
  assert.equal(prediction, true);
  assert.equal(preview, true);
  console.log("Tutorial verified", JSON.stringify(layouts));
  await selectTab("Objective");
  slide = await state();
  assert.equal(slide.count, 9, JSON.stringify(slide));
  for (let i = 0; i < 18; i++) {
    slide = await state();
    assert.ok(slide.clientHeight > 0 && slide.scrollHeight <= slide.clientHeight + 1, JSON.stringify(slide));
    if (slide.title === "Watch the solution") break;
    await next();
  }
  assert.equal(slide.title, "Watch the solution");
  let embed;
  for (let i = 0; i < 50; i++) {
    embed = await evaluate(`(() => {
      const root = document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot;
      const frame = [...(root?.querySelectorAll("iframe") ?? [])].find(x => x.title === "Percentage Platform solution route");
      const inner = [...(frame?.contentDocument?.querySelectorAll("iframe") ?? [])].find(x => x.title === "Percentage Platform rendered level");
      const bridge = inner?.contentDocument?.querySelector("#bridge");
      return { outer: !!frame, inner: !!inner, bridge: !!bridge,
        width: bridge ? getComputedStyle(bridge).width : null, url: frame?.contentDocument?.URL };
    })()`);
    if (embed.bridge) break;
    await sleep(300);
  }
  assert.equal(embed.bridge, true, JSON.stringify(embed));
  assert.equal(embed.width, "240px", JSON.stringify(embed));
  const responsive = [];
  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    await send("Emulation.setDeviceMetricsOverride", { ...viewport, deviceScaleFactor: 1, mobile: viewport.width < 500 });
    await sleep(500);
    const page = await evaluate(`({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth })`);
    slide = await state();
    responsive.push({ viewport, page, slide });
    assert.ok(page.scrollWidth <= page.clientWidth, JSON.stringify(page));
    assert.ok(slide.clientHeight > 0 && slide.scrollHeight <= slide.clientHeight + 1, JSON.stringify(slide));
  }
  console.log("Objective, embed and responsive verified", JSON.stringify({ embed, responsive }));
} finally {
  socket?.close();
  if (chrome.exitCode === null) {
    chrome.kill();
    await new Promise((resolve) => chrome.once("exit", resolve));
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}

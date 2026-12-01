// Recreate the reference using the same builder capture and mask functions as the app.
// Run: node public/game/levels/01-03-builder-festival-notice-board/capture-reference.mjs
// Set CHROME_PATH if Chrome is not installed at the macOS default path.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtemp, readFile, rm, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stripTypeScriptTypes } from "node:module";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../..");
const profile = await mkdtemp(path.join(tmpdir(), "festival-board-capture-"));
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/") {
      res.setHeader("Content-Type", "text/html");
      res.end('<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"html2canvas":"/html2canvas.js"}}</script>');
    } else if (url.pathname === "/html2canvas.js") {
      res.setHeader("Content-Type", "text/javascript");
      res.end(await readFile(path.join(root, "node_modules/html2canvas/dist/html2canvas.esm.js")));
    } else {
      const modules = new Set(["builder-rendering", "content-version", "game-rules", "selector-rules"]);
      const name = url.pathname.slice(1).replace(/\.ts$/, "");
      if (!modules.has(name)) throw new Error("Not found");
      const source = await readFile(path.join(root, "app", `${name}.ts`), "utf8");
      res.setHeader("Content-Type", "text/javascript");
      res.end(stripTypeScriptTypes(source));
    }
  } catch {
    res.statusCode = 404;
    res.end("Not found");
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const chrome = spawn(process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0",
  `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });
try {
  let debugPort;
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      debugPort = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]);
      break;
    } catch { await new Promise((resolve) => setTimeout(resolve, 100)); }
  }
  if (!debugPort) throw new Error("Chrome did not start");
  const target = await (await fetch(`http://127.0.0.1:${debugPort}/json/new?http://127.0.0.1:${port}/`, { method: "PUT" })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let nextId = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  await send("Page.enable");
  await send("Page.navigate", { url: `http://127.0.0.1:${port}/` });
  await new Promise((resolve) => setTimeout(resolve, 500));
  const html = await readFile(path.join(here, "index.html"), "utf8");
  const initialCss = await readFile(path.join(here, "index.css"), "utf8");
  const solutionCss = await readFile(path.join(here, "solution.css"), "utf8");
  const testSource = stripTypeScriptTypes((await readFile(path.join(here, "index.test.ts"), "utf8"))
    .replace(/^import .*;\n/gm, ""));
  const expression = `(async () => {
    const {builderDocument, captureBuilderImage, createBuilderMask, compareBuilderImages} = await import("/builder-rendering");
    const {measureBudget} = await import("/game-rules");
    const html = ${JSON.stringify(html)}, initialCss = ${JSON.stringify(initialCss)}, solutionCss = ${JSON.stringify(solutionCss)};
    const viewport = {width: 360, height: 400};
    const initial = {html, css: initialCss}, solution = {html, css: solutionCss};
    const a = await captureBuilderImage(initial, viewport);
    const b = await captureBuilderImage(solution, viewport);
    const again = await captureBuilderImage(solution, viewport);
    const mask = await createBuilderMask(a, b);
    async function runTests(source) {
      const frame = document.createElement("iframe");
      frame.srcdoc = builderDocument(source, viewport);
      document.body.appendChild(frame);
      await new Promise(resolve => frame.onload = resolve);
      const results = [];
      const assert = { equal(actual, expected) {
        if (actual !== expected) throw new Error("Expected " + String(expected) + ", got " + String(actual));
      }};
      const it = (name, fn) => { try { fn(); results.push({name, passed: true}); }
        catch (error) { results.push({name, passed: false, error: error.message}); } };
      new Function("container", "assert", "it", ${JSON.stringify(testSource)})(frame.contentDocument.body, assert, it);
      frame.remove();
      return results;
    }
    const variants = {
      featuredClass: solutionCss.replace("#featured-event {", ".featured {"),
      idAttribute: solutionCss.replace("#featured-event {", "[id=featured-event] {"),
      secondDiv: solutionCss.replace("#featured-event {", "div:nth-of-type(2) {"),
      classAttribute: solutionCss.replace(".event-card {", "[class~=event-card] {"),
      notLast: solutionCss.replace(".event-card {", "div:not(:last-of-type) {"),
      paragraphSibling: solutionCss.replace(".event-card {", "p~div:not(:last-of-type) {"),
      nearColors: solutionCss.replace("#234c60", "#244c60").replace("#e4d7f4", "#e5d7f4").replace("#6b2b72", "#6c2b72"),
      qualified: solutionCss.replace("p {", "main p {").replace(".event-card {", "div.event-card {").replace("#featured-event {", "div#featured-event {"),
      important: solutionCss.replace("#234c60;", "#234c60 !important;").replace("#e4d7f4;", "#e4d7f4 !important;").replace("#6b2b72;", "#6b2b72 !important;"),
      commentsAndCase: "/* Selector choices remain the same. */\\n" + solutionCss.replace("#234c60", "#234C60").replace("#e4d7f4", "#E4D7F4").replace("#6b2b72", "#6B2B72"),
    };
    const attacks = {};
    for (const [name, css] of Object.entries(variants)) {
      const source = {html, css};
      const image = await captureBuilderImage(source, viewport);
      const visual = await compareBuilderImages(b, image, mask);
      const spent = measureBudget(source).css.spent;
      const budgetScore = Math.max(0, 100 * (1 - Math.max(0, spent - 15) / 15));
      attacks[name] = {visual, total: Math.round((visual * 2 + budgetScore) / 3), cssSpent: spent,
        tests: await runTests(source)};
    }
    return {reference: b, mask, reproducible: b === again,
      starterScore: await compareBuilderImages(b, a, mask),
      solutionScore: await compareBuilderImages(b, again, mask),
      starterBudget: measureBudget(initial), solutionBudget: measureBudget(solution),
      starterTests: await runTests(initial), solutionTests: await runTests(solution), attacks};
  })()`;
  const evaluated = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (evaluated.exceptionDetails) throw new Error(evaluated.exceptionDetails.exception?.description ?? evaluated.exceptionDetails.text);
  const { reference, mask, ...report } = evaluated.result.value;
  if (!report.reproducible || report.solutionScore !== 100 || report.starterScore >= 100
    || report.starterTests.every((test) => test.passed) || report.solutionTests.some((test) => !test.passed)
    || report.starterBudget.html.spent !== 44 || report.solutionBudget.html.spent !== 44
    || report.starterBudget.css.spent !== 6 || report.solutionBudget.css.spent !== 15
    || report.attacks.featuredClass.total >= 100 || report.attacks.featuredClass.tests.every((test) => test.passed)
    || report.attacks.notLast.tests.every((test) => test.passed)
    || report.attacks.paragraphSibling.tests.every((test) => test.passed)
    || ["qualified", "important", "commentsAndCase"].some((name) =>
      report.attacks[name].total !== 100 || report.attacks[name].tests.some((test) => !test.passed))) {
    throw new Error(JSON.stringify(report));
  }
  await mkdir(path.join(here, "references"), { recursive: true });
  for (const [name, data] of [["360x400-reference.png", reference], ["360x400-mask.png", mask]]) {
    await writeFile(path.join(here, "references", name), Buffer.from(data.split(",")[1], "base64"));
  }
  console.log(JSON.stringify(report, null, 2));
  if (process.argv.includes("--ui")) {
    // The local app must already be running. This browser profile is isolated.
    const errors = [];
    socket.addEventListener("message", ({ data }) => {
      const event = JSON.parse(data);
      if (event.method === "Runtime.exceptionThrown") errors.push(event.params.exceptionDetails.text);
      if (event.method === "Runtime.consoleAPICalled" && event.params.type === "error") {
        errors.push(event.params.args.map((arg) => arg.value ?? arg.description).join(" "));
      }
    });
    await send("Runtime.enable");
    const evaluate = async (js) => {
      const result = await send("Runtime.evaluate", { expression: js, awaitPromise: true, returnByValue: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
      return result.result.value;
    };
    const app = process.env.FESTIVAL_APP_URL ?? "http://localhost:3000";
    await send("Page.navigate", { url: `${app}/gem-runner/en-US/selectors/01-03-builder-festival-notice-board/` });
    await evaluate(`(async () => {
      for (let i = 0; i < 200; i++) {
        if (document.querySelector('[data-tour="builder-editor"]') && document.querySelector('.presentationPreview')?.firstElementChild?.shadowRoot?.querySelector('.reveal')) return true;
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      throw new Error("Builder or tutorial did not load: " + document.body.innerText.slice(0, 500));
    })()`);
    const snapshot = await evaluate(`({
      title: document.title,
      buttons: Array.from(document.querySelectorAll("button")).map(b => b.innerText || b.getAttribute("aria-label")).filter(Boolean),
      slides: Array.from(document.querySelector('.presentationPreview').firstElementChild.shadowRoot.querySelectorAll(".slides section")).map(s => s.innerText.slice(0, 100)),
      frames: Array.from(document.querySelectorAll("iframe")).map(f => f.title)
    })`);
    console.log("App snapshot:", JSON.stringify(snapshot, null, 2));
    const deckReport = await evaluate(`(async () => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const root = () => document.querySelector('.presentationPreview').firstElementChild.shadowRoot;
      const next = async () => { root().querySelector(".navigate-right").click(); await wait(500); };
      await next(); await next();
      const question = root().querySelector("section.present .qa.question");
      const answer = root().querySelector("section.present .qa.answer");
      const result = root().querySelector("section.present .library-result");
      const code = root().querySelectorAll("section.present pre code");
      const before = answer?.classList.contains("visible");
      const resultBefore = result?.classList.contains("visible");
      await next();
      const after = answer?.classList.contains("visible");
      const resultAfter = result?.classList.contains("visible");
      const styles = result && [...result.querySelectorAll("p,div")].map(el => ({
        text: el.textContent, color: getComputedStyle(el).color,
        background: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderTopStyle
      }));
      const bounds = result && {
        slideBottom: root().querySelector("section.present").getBoundingClientRect().bottom,
        resultBottom: result.getBoundingClientRect().bottom
      };
      document.querySelector('[data-tour="builder-objective"] button').click();
      await wait(800);
      const objective = root().querySelector("section.present")?.innerText;
      await next();
      const objectiveNext = root().querySelector("section.present")?.innerText;
      document.querySelector('[data-tour="builder-blueprints"] button').click();
      await wait(700);
      const img = document.querySelector('img[alt*="Festival Notice Board"]');
      document.querySelector('[data-tour="builder-preview"] button').click();
      await wait(800);
      const frame = [...document.querySelectorAll("iframe")].find(f => f.contentDocument?.querySelector("main.level"));
      return {question: !!question, answerHiddenBefore: before === false, answerVisibleAfter: after === true,
        resultHiddenBefore: resultBefore === false, resultVisibleAfter: resultAfter === true, codeBlocks: code.length,
        styles, bounds, objective, objectiveNext, referenceLoaded: !!img?.complete && img.naturalWidth === 360,
        previewHtml: frame?.contentDocument?.querySelector("main.level")?.outerHTML};
    })()`);
    console.log("Deck and preview:", JSON.stringify(deckReport, null, 2));
    if (!deckReport.question || !deckReport.answerHiddenBefore || !deckReport.answerVisibleAfter
      || !deckReport.resultHiddenBefore || !deckReport.resultVisibleAfter || deckReport.codeBlocks !== 1
      || !deckReport.referenceLoaded || !deckReport.previewHtml?.includes('id="featured-event"')
      || !deckReport.objective?.includes("Festival Notice Board") || !deckReport.objectiveNext?.includes("Check your work")
      || deckReport.styles?.[0]?.background !== "rgb(230, 230, 250)"
      || deckReport.styles?.[1]?.background !== "rgb(230, 230, 250)"
      || deckReport.styles?.[1]?.border !== "solid" || deckReport.styles?.[2]?.border !== "none") {
      throw new Error("App deck or preview verification failed");
    }
    if (deckReport.bounds.resultBottom > deckReport.bounds.slideBottom + 1) throw new Error("Prediction slide overflows");
    const uiCheck = async () => {
      await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
      return evaluate(`(async () => {
        for (let i = 0; i < 100; i++) {
          const dialog = document.querySelector('[role="dialog"][aria-labelledby="builder-result-title"]');
          if (dialog) return {title: dialog.querySelector("h2").innerText,
            score: dialog.querySelector('[aria-label^="Final score"]').getAttribute("aria-label"),
            metrics: dialog.innerText};
          await new Promise(resolve => setTimeout(resolve, 200));
        }
        throw new Error("Design check did not finish");
      })()`);
    };
    const starterUi = await uiCheck();
    await evaluate(`document.querySelector('[aria-label="Close results"]').click();
      document.querySelector('[data-tour="builder-budgets"] button[aria-label^="CSS tab"]').click()`);
    await evaluate(`(async () => {
      for (let i = 0; i < 100; i++) {
        const editor = document.querySelector('[data-tour="builder-editor"] [aria-label="Editor content"]');
        const selected = document.querySelector('[data-tour="builder-budgets"] button[aria-label^="CSS tab"]');
        const visibleCode = document.querySelector('[data-tour="builder-editor"] .view-lines')?.textContent;
        if (editor && selected?.getAttribute("aria-pressed") === "true" && visibleCode?.includes("padding")) {
          editor.focus(); return true;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      throw new Error("CSS editor not available");
    })()`);
    const platform = await evaluate(`navigator.platform`);
    const modifier = /Mac/.test(platform) ? 4 : 2;
    await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "a", code: "KeyA", windowsVirtualKeyCode: 65, nativeVirtualKeyCode: 65, modifiers: modifier });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", windowsVirtualKeyCode: 65, nativeVirtualKeyCode: 65, modifiers: modifier });
    await send("Input.insertText", { text: solutionCss });
    const preview = await evaluate(`(async () => {
      for (let i = 0; i < 100; i++) {
        const frame = [...document.querySelectorAll("iframe")].find(f => f.contentDocument?.querySelector("main.level"));
        const main = frame?.contentDocument?.querySelector("main.level");
        const cards = main?.querySelectorAll(".event-card");
        if (cards?.length === 2 && frame.contentWindow.getComputedStyle(cards[0]).backgroundColor === "rgb(228, 215, 244)") {
          return {html: main.outerHTML, background: frame.contentWindow.getComputedStyle(cards[0]).backgroundColor};
        }
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      throw new Error("Solution preview did not update");
    })()`);
    const solutionUi = await uiCheck();
    const editorState = await evaluate(`({budget: document.querySelector('[data-tour="builder-budgets"] button[aria-label^="CSS tab"]').getAttribute("aria-label"),
      text: document.querySelector('[data-tour="builder-editor"] .view-lines')?.innerText})`);
    console.log("UI design checks:", JSON.stringify({starterUi, preview, editorState, solutionUi}, null, 2));
    if (!starterUi.score.startsWith("Final score 87 percent") || !solutionUi.score.startsWith("Final score 100 percent")
      || editorState.budget !== "CSS tab, budget 15 of 15"
      || (preview.html.match(/class="event-card featured"/g) ?? []).length !== 2
      || !preview.html.includes("Festival guide: find the information desk.")) {
      throw new Error("Unexpected UI design score");
    }
    await evaluate(`document.querySelector('[aria-label="Close results"]').click()`);
    for (const size of [{ width: 390, height: 844 }, { width: 768, height: 1024 }]) {
      await send("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 1, mobile: true });
      await new Promise((resolve) => setTimeout(resolve, 400));
      const layout = await evaluate(`({viewport: [innerWidth, innerHeight], bodyWidth: document.body.scrollWidth,
        lesson: !!document.querySelector('[data-tour="builder-lesson"]'), editor: !!document.querySelector('[data-tour="builder-editor"]')})`);
      console.log("Layout:", JSON.stringify(layout));
      if (!layout.lesson || !layout.editor || layout.bodyWidth > layout.viewport[0]) throw new Error("Responsive layout check failed");
    }
    console.log("Browser errors:", JSON.stringify(errors));
    if (errors.length) throw new Error("The browser reported errors");
  }
  socket.close();
} finally {
  chrome.kill("SIGTERM");
  server.close();
  await new Promise((resolve) => chrome.once("exit", resolve));
  await rm(profile, { recursive: true, force: true });
}

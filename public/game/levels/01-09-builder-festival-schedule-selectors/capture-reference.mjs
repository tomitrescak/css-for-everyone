// Uses the app's capture, mask, budget and comparison functions in isolated Chrome.
// Run from the repository root: node public/game/levels/01-09-builder-festival-schedule-selectors/capture-reference.mjs [--write] [--ui]
// For --ui, start the app first; FESTIVAL_APP_URL and CHROME_PATH are optional.
// The builder scores pixels and budgets, not index.test.ts. Position-based family selection
// and a generated full title can still score 100% without satisfying the semantic tasks;
// a near-color mismatch can round to 100%. Robust enforcement requires engine changes.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../..");
const profile = await mkdtemp(path.join(tmpdir(), "festival-schedule-selectors-"));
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
      const name = url.pathname.slice(1).replace(/\.ts$/, "");
      if (!["builder-rendering", "content-version", "game-rules", "selector-rules"].includes(name)) throw new Error("Not found");
      res.setHeader("Content-Type", "text/javascript");
      res.end(stripTypeScriptTypes(await readFile(path.join(root, "app", `${name}.ts`), "utf8")));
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
  for (let i = 0; i < 100; i++) {
    try { debugPort = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]); break; }
    catch { await new Promise((resolve) => setTimeout(resolve, 100)); }
  }
  if (!debugPort) throw new Error("Chrome did not start");
  const target = await (await fetch(`http://127.0.0.1:${debugPort}/json/new?http://127.0.0.1:${port}/`, { method: "PUT" })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const errors = [];
  socket.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) {
      const item = pending.get(msg.id); pending.delete(msg.id);
      if (msg.error) item.reject(new Error(msg.error.message)); else item.resolve(msg.result);
    } else if (msg.method === "Runtime.exceptionThrown") errors.push(msg.params.exceptionDetails.text);
    else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") errors.push(msg.params.args.map((a) => a.value ?? a.description).join(" "));
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const next = ++id; pending.set(next, { resolve, reject }); socket.send(JSON.stringify({ id: next, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url: `http://127.0.0.1:${port}/` });
  await new Promise((resolve) => setTimeout(resolve, 500));
  const html = await readFile(path.join(here, "index.html"), "utf8");
  const initialCss = await readFile(path.join(here, "index.css"), "utf8");
  const solutionCss = await readFile(path.join(here, "solution.css"), "utf8");
  const { scoring } = parse(await readFile(path.join(here, "level.yaml"), "utf8"));
  const testSource = stripTypeScriptTypes((await readFile(path.join(here, "index.test.ts"), "utf8")).replace(/^import .*;\n/gm, ""));
  const result = await evaluate(`(async () => {
    const {builderDocument, captureBuilderImage, createBuilderMask, compareBuilderImages} = await import("/builder-rendering");
    const {measureBudget} = await import("/game-rules");
    const html = ${JSON.stringify(html)}, initialCss = ${JSON.stringify(initialCss)}, solutionCss = ${JSON.stringify(solutionCss)};
    const cssBudget = ${JSON.stringify(scoring.cssBudget)};
    const viewport = {width: 360, height: 400};
    const initial = {html, css: initialCss}, solution = {html, css: solutionCss};
    const a = await captureBuilderImage(initial, viewport), b = await captureBuilderImage(solution, viewport);
    const again = await captureBuilderImage(solution, viewport), mask = await createBuilderMask(a, b);
    async function runTests(source) {
      const frame = document.createElement("iframe"); frame.srcdoc = builderDocument(source, viewport);
      document.body.appendChild(frame); await new Promise(resolve => frame.onload = resolve);
      const results = [];
      const assert = {equal(actual, expected) {if (actual !== expected) throw new Error("Expected " + expected + ", got " + actual)}};
      const it = (name, fn) => {try {fn(); results.push({name, passed: true})} catch (error) {results.push({name, passed: false, error: error.message})}};
      new Function("container", "assert", "it", ${JSON.stringify(testSource)})(frame.contentDocument.body, assert, it);
      frame.remove(); return results;
    }
    const variants = {
      token: solutionCss.replace('[data-audience="family"]', '[data-audience~="family"]'),
      positional: solutionCss.replace('tr[data-audience="family"]', 'tr:is(:nth-child(1), :nth-child(4))'),
      nearColor: solutionCss.replace('#ede5fa', '#eee5fa'),
      unscoped: solutionCss.replaceAll('tbody > tr:nth-child(', 'tr:nth-child('),
      fullTitle: solutionCss.replace('font-size: 24px;', 'font-size: 0;')
        .replace('content: "★ ";', 'content: "★ Festival Schedule ✦"; font-size: 24px;')
        .replace(/h1::after\\s*\\{[^}]*\\}/, ''),
      validAlternate: solutionCss.replaceAll('tbody > tr', 'tbody tr')
        .replace('[data-audience="family"]', "[data-audience='family']")
        .replaceAll('background-color:', 'background:')
        .replace('h1::before', 'h1:before').replace('h1::after', 'h1:after')
    };
    const attacks = {};
    for (const [name, css] of Object.entries(variants)) {
      const visual = await compareBuilderImages(b, await captureBuilderImage({html, css}, viewport), mask);
      const spent = measureBudget({html, css}).css.spent;
      const budget = Math.max(0, 100 * (1 - Math.max(0, spent - cssBudget) / cssBudget));
      attacks[name] = {visual, total: Math.round((visual * 2 + budget) / 3), cssSpent: spent, tests: await runTests({html, css})};
    }
    return {reference: b, mask, reproducible: b === again,
      starterScore: await compareBuilderImages(b, a, mask), solutionScore: await compareBuilderImages(b, again, mask),
      starterBudget: measureBudget(initial), solutionBudget: measureBudget(solution),
      starterTests: await runTests(initial), solutionTests: await runTests(solution), attacks};
  })()`);
  const { reference, mask, ...report } = result;
  console.log("Capture report:", JSON.stringify(report, null, 2));
  if (!report.reproducible || report.solutionScore !== 100 || report.starterScore >= 100 ||
      report.starterTests.some((test) => test.passed) || report.solutionTests.some((test) => !test.passed) ||
      report.starterBudget.html.spent !== scoring.htmlBudget || report.solutionBudget.html.spent !== scoring.htmlBudget ||
      report.starterBudget.css.spent !== 18 || report.solutionBudget.css.spent !== scoring.cssBudget ||
      report.attacks.unscoped.total >= 100 || report.attacks.unscoped.tests.every((test) => test.passed) ||
      report.attacks.validAlternate.total !== 100 || report.attacks.validAlternate.tests.some((test) => !test.passed) ||
      report.attacks.positional.total !== 100 || report.attacks.positional.tests.every((test) => test.passed) ||
      report.attacks.fullTitle.total !== 100 || report.attacks.fullTitle.tests.every((test) => test.passed) ||
      report.attacks.nearColor.total !== 100 || report.attacks.nearColor.tests.every((test) => test.passed)) throw new Error("Capture, budgets or tests failed");
  await mkdir(path.join(here, "references"), { recursive: true });
  for (const [name, data] of [["360x400-reference.png", reference], ["360x400-mask.png", mask]]) {
    const output = Buffer.from(data.split(",")[1], "base64");
    let existing;
    try { existing = await readFile(path.join(here, "references", name)); } catch {}
    if (existing && !existing.equals(output) && !process.argv.includes("--write")) throw new Error(`${name} differs from the checked-in capture; use --write to regenerate`);
    if (!existing || !existing.equals(output)) await writeFile(path.join(here, "references", name), output);
  }
  if (process.argv.includes("--ui")) {
    const app = process.env.FESTIVAL_APP_URL ?? "http://localhost:3000";
    await send("Page.navigate", { url: `${app}/gem-runner/en-US/advanced-selectors/01-09-builder-festival-schedule-selectors/` });
    await evaluate(`(async () => {
      for (let i=0;i<200;i++) {
        if (document.querySelector('[data-tour="builder-editor"]') && document.querySelector('.presentationPreview')?.firstElementChild?.shadowRoot?.querySelector('.reveal')) return;
        await new Promise(r=>setTimeout(r,200));
      } throw Error("Builder did not load: "+document.body.innerText.slice(0,500));
    })()`);
    const deck = await evaluate(`(async () => {
      const wait = ms => new Promise(r=>setTimeout(r,ms));
      const root = () => document.querySelector('.presentationPreview').firstElementChild.shadowRoot;
      const next = async () => {root().querySelector(".navigate-right").click(); await wait(400)};
      const fit = () => {
        const slide = root().querySelector("section.present"), bounds = slide.getBoundingClientRect();
        return {heading: slide.querySelector("h1,h2")?.innerText, overflow: Math.max(0, ...[...slide.children].map(c=>c.getBoundingClientRect().bottom - bounds.bottom))};
      };
      const fits = [fit()];
      const title = root().querySelector("section.present")?.innerText;
      await next();
      const q = root().querySelector("section.present .qa.question"), a = root().querySelector("section.present .qa.answer"), demo = root().querySelector("section.present .label-demo");
      const hidden = a && demo && !a.classList.contains("visible") && !demo.classList.contains("visible");
      const beforeTop = demo.getBoundingClientRect().top;
      await next();
      const visible = a.classList.contains("visible") && demo.classList.contains("visible");
      const stable = Math.abs(beforeTop - demo.getBoundingClientRect().top) < 1;
      fits.push(fit());
      const label = demo.querySelector(".label");
      const generated = [getComputedStyle(label,"::before").content,getComputedStyle(label,"::after").content];
      await next(); fits.push(fit()); await next(); fits.push(fit()); await next();
      const secondQ = root().querySelector("section.present .qa.question"), secondA = root().querySelector("section.present .qa.answer"), secondDemo = root().querySelector("section.present .audience-demo");
      const secondHidden = secondA && secondDemo && !secondA.classList.contains("visible") && !secondDemo.classList.contains("visible");
      const secondTop = secondDemo.getBoundingClientRect().top;
      await next();
      const secondVisible = secondA.classList.contains("visible") && secondDemo.classList.contains("visible");
      const secondStable = Math.abs(secondTop - secondDemo.getBoundingClientRect().top) < 1;
      fits.push(fit());
      const colors = [...secondDemo.querySelectorAll("div")].map(e=>getComputedStyle(e).color);
      const bounds = {slide: root().querySelector("section.present").getBoundingClientRect().bottom, demo: secondDemo.getBoundingClientRect().bottom};
      await next(); fits.push(fit());
      document.querySelector('[data-tour="builder-objective"] button').click(); await wait(800);
      const objective = root().querySelector("section.present")?.innerText;
      const slides = root().querySelectorAll(".slides section").length;
      fits.push(fit());
      await next(); const check = root().querySelector("section.present")?.innerText;
      fits.push(fit());
      for (let i=0;i<5;i++) {await next(); fits.push(fit())}
      document.querySelector('[data-tour="builder-blueprints"] button').click(); await wait(700);
      const img = document.querySelector('img[alt*="Festival Schedule Selectors"]');
      document.querySelector('[data-tour="builder-preview"] button').click(); await wait(700);
      const frame = [...document.querySelectorAll("iframe")].find(f=>f.contentDocument?.querySelector("main.level"));
      return {title, question:!!q,hidden,visible,stable,generated,secondQuestion:!!secondQ,secondHidden,secondVisible,secondStable,colors,bounds,fits,objective,slides,check,referenceLoaded:!!img?.complete && img.naturalWidth===360,preview:frame?.contentDocument?.querySelector("main.level")?.outerHTML};
    })()`);
    console.log("Deck report:", JSON.stringify(deck, null, 2));
    if (!deck.question || !deck.hidden || !deck.visible || !deck.stable || !deck.secondQuestion || !deck.secondHidden || !deck.secondVisible || !deck.secondStable || deck.fits.some(f=>f.overflow>1) ||
      deck.generated[0] !== '"♪ "' || deck.generated[1] !== '" ✦"' || deck.colors[0] !== "rgb(128, 0, 128)" ||
      deck.colors[1] !== "rgb(36, 33, 59)" || deck.bounds.demo > deck.bounds.slide + 1 ||
      !deck.referenceLoaded || !deck.preview?.includes('data-audience="family evening"') || !deck.objective?.includes("Festival Schedule") || !deck.check?.includes("Check your work")) throw Error("Deck or preview failed");
    const check = async () => {
      await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
      return evaluate(`(async()=>{for(let i=0;i<150;i++){const d=document.querySelector('[role="dialog"][aria-labelledby="builder-result-title"]'); if(d)return {score:d.querySelector('[aria-label^="Final score"]').getAttribute("aria-label"),text:d.innerText}; await new Promise(r=>setTimeout(r,200))}throw Error("Check timed out: "+document.body.innerText.slice(-1200))})()`);
    };
    const starter = await check();
    await evaluate(`document.querySelector('[aria-label="Close results"]').click(); document.querySelector('[data-tour="builder-budgets"] button[aria-label^="CSS tab"]').click()`);
    await evaluate(`(async()=>{for(let i=0;i<100;i++){const e=document.querySelector('[data-tour="builder-editor"] [aria-label="Editor content"]'), code=document.querySelector('[data-tour="builder-editor"] .view-lines')?.textContent; if(e && code?.includes("padding") && document.querySelector('[data-tour="builder-budgets"] button[aria-label^="CSS tab"]')?.getAttribute("aria-pressed")==="true"){e.focus();return} await new Promise(r=>setTimeout(r,100))}throw Error("CSS editor missing")})()`);
    const modifier = /Mac/.test(await evaluate("navigator.platform")) ? 4 : 2;
    await send("Input.dispatchKeyEvent", { type:"rawKeyDown", key:"a", code:"KeyA", windowsVirtualKeyCode:65, nativeVirtualKeyCode:65, modifiers:modifier });
    await send("Input.dispatchKeyEvent", { type:"keyUp", key:"a", code:"KeyA", windowsVirtualKeyCode:65, nativeVirtualKeyCode:65, modifiers:modifier });
    await send("Input.insertText", {text: solutionCss});
    const preview = await evaluate(`(async()=>{for(let i=0;i<100;i++){const f=[...document.querySelectorAll("iframe")].find(f=>f.contentDocument?.querySelector("main.level"));const m=f?.contentDocument?.querySelector("main.level"),r=m?.querySelectorAll("tbody > tr");if(r?.length===4&&f.contentWindow.getComputedStyle(r[0]).backgroundColor==="rgb(237, 229, 250)")return {html:m.outerHTML,colors:[...r].map(e=>f.contentWindow.getComputedStyle(e).backgroundColor)};await new Promise(r=>setTimeout(r,100))}throw Error("Solution preview did not update")})()`);
    const solution = await check();
    const budget = await evaluate(`document.querySelector('[data-tour="builder-budgets"] button[aria-label^="CSS tab"]').getAttribute("aria-label")`);
    console.log("UI checks:", JSON.stringify({starter, solution, budget, preview}, null, 2));
    if (starter.score.startsWith("Final score 100 percent") || !solution.score.startsWith("Final score 100 percent") || budget !== `CSS tab, budget ${scoring.cssBudget} of ${scoring.cssBudget}` || !preview.html.includes('data-audience="family evening"')) throw Error("UI score or budget failed");
    await evaluate(`document.querySelector('[aria-label="Close results"]').click(); document.querySelector('[data-tour="builder-editor"] [aria-label="Editor content"]').focus()`);
    await send("Input.dispatchKeyEvent", { type:"rawKeyDown", key:"a", code:"KeyA", windowsVirtualKeyCode:65, nativeVirtualKeyCode:65, modifiers:modifier });
    await send("Input.dispatchKeyEvent", { type:"keyUp", key:"a", code:"KeyA", windowsVirtualKeyCode:65, nativeVirtualKeyCode:65, modifiers:modifier });
    await send("Input.insertText", {text: solutionCss.replaceAll("tbody > tr:nth-child(", "tr:nth-child(")});
    const unscopedPreview = await evaluate(`(async()=>{for(let i=0;i<100;i++){const f=[...document.querySelectorAll("iframe")].find(f=>f.contentDocument?.querySelector("main.level"));const m=f?.contentDocument?.querySelector("main.level"),r=m?.querySelectorAll("tbody > tr"),h=m?.querySelector("thead tr");if(r?.length===4&&f.contentWindow.getComputedStyle(h).backgroundColor==="rgb(237, 229, 250)")return {header:f.contentWindow.getComputedStyle(h).backgroundColor, rows:[...r].map(e=>f.contentWindow.getComputedStyle(e).backgroundColor)};await new Promise(r=>setTimeout(r,100))}throw Error("Unscoped preview did not update")})()`);
    const unscoped = await check();
    console.log("Unscoped UI check:", JSON.stringify({unscoped, unscopedPreview}, null, 2));
    if (unscoped.score.startsWith("Final score 100 percent")) throw Error("Unscoped stripes still score 100%");
    await evaluate(`document.querySelector('[aria-label="Close results"]').click()`);
    for (const size of [{width:390,height:844},{width:768,height:1024}]) {
      await send("Emulation.setDeviceMetricsOverride", {...size, deviceScaleFactor:1, mobile:true});
      await new Promise(r=>setTimeout(r,500));
      const layout = await evaluate(`({viewport:[innerWidth,innerHeight],bodyWidth:document.body.scrollWidth,lesson:!!document.querySelector('[data-tour="builder-lesson"]'),editor:!!document.querySelector('[data-tour="builder-editor"]')})`);
      console.log("Layout:", JSON.stringify(layout));
      if (!layout.lesson || !layout.editor || layout.bodyWidth > layout.viewport[0]) throw Error("Responsive layout failed");
    }
    console.log("Browser errors:", JSON.stringify(errors));
    if (errors.length) throw Error("Browser errors occurred");
  }
  socket.close();
} finally {
  chrome.kill("SIGTERM");
  server.close();
  await new Promise((resolve) => chrome.once("exit", resolve));
  await rm(profile, { recursive: true, force: true });
}

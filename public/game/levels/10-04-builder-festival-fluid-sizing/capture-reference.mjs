// Isolated builder capture and, optionally, player UI verification.
// Run from the repository root. --ui injects an index entry into this
// disposable Chrome session only; it never edits the campaign index.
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
const levelId = "10-04-builder-festival-fluid-sizing";
const profile = await mkdtemp(path.join(tmpdir(), "g2-fluid-builder-"));
const modules = new Set(["builder-rendering", "content-version", "game-rules", "selector-rules"]);
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, "http://localhost").pathname;
    if (pathname === "/") {
      res.setHeader("Content-Type", "text/html");
      res.end('<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"html2canvas":"/html2canvas.js"}}</script>');
    } else if (pathname === "/html2canvas.js") {
      res.setHeader("Content-Type", "text/javascript");
      res.end(await readFile(path.join(root, "node_modules/html2canvas/dist/html2canvas.esm.js")));
    } else {
      const name = pathname.slice(1).replace(/\.ts$/, "");
      if (!modules.has(name)) throw new Error("Not found");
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
let socket;
try {
  let debugPort;
  for (let i = 0; i < 100; i++) {
    try { debugPort = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]); break; }
    catch { await new Promise((resolve) => setTimeout(resolve, 100)); }
  }
  if (!debugPort) throw new Error("Chrome did not start");
  const target = await (await fetch(`http://127.0.0.1:${debugPort}/json/new?http://127.0.0.1:${port}/`, { method: "PUT" })).json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const exceptions = [];
  let intercept;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === "Runtime.exceptionThrown") exceptions.push(message.params.exceptionDetails.text);
    if (message.method === "Fetch.requestPaused") void intercept(message.params);
    if (!message.id || !pending.has(message.id)) return;
    const request = pending.get(message.id); pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message)); else request.resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const next = ++id; pending.set(next, { resolve, reject }); socket.send(JSON.stringify({ id: next, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.navigate", { url: `http://127.0.0.1:${port}/` });
  await new Promise((resolve) => setTimeout(resolve, 500));
  const html = await readFile(path.join(here, "index.html"), "utf8");
  const starter = await readFile(path.join(here, "index.css"), "utf8");
  const solution = await readFile(path.join(here, "solution.css"), "utf8");
  const alternative = solution.replace("1rem + 2vw", "2vw + 1rem");
  const definition = parse(await readFile(path.join(here, "level.yaml"), "utf8"));
  const test = stripTypeScriptTypes((await readFile(path.join(here, "index.test.ts"), "utf8")).replace(/^import .*;\n/gm, ""));
  const result = await evaluate(`(async () => {
    const {builderDocument,captureBuilderImage,createBuilderMask,compareBuilderImages} = await import("/builder-rendering");
    const {measureBudget,measureLearnerBudget,scoreLearnerBudget,findRestrictionViolations} = await import("/game-rules");
    const initial={html:${JSON.stringify(html)},css:${JSON.stringify(starter)}};
    const solution={html:initial.html,css:${JSON.stringify(solution)}};
    const alternative={html:initial.html,css:${JSON.stringify(alternative)}};
    const level={initial,scoring:${JSON.stringify(definition.scoring)},restrictions:${JSON.stringify(definition.restrictions)}};
    async function inspect(source,viewport,rootSize) {
      const frame=document.createElement("iframe");
      frame.style.cssText="width:"+viewport.width+"px;height:"+viewport.height+"px;border:0";
      frame.srcdoc=builderDocument(source,viewport); document.body.appendChild(frame);
      await new Promise(resolve=>frame.onload=resolve);
      const doc=frame.contentDocument, view=frame.contentWindow;
      if(rootSize)doc.documentElement.style.fontSize=rootSize+"px";
      const tests=[], assert={equal(a,b){if(a!==b)throw Error("Expected "+b+", got "+a)}};
      const it=(name,fn)=>{try{fn();tests.push({name,passed:true})}catch(e){tests.push({name,passed:false,error:e.message})}};
      new Function("container","assert","it",${JSON.stringify(test)})(doc.body,assert,it);
      const title=doc.querySelector(".title"), panel=doc.querySelector(".panel"), p=doc.querySelector(".panel p");
      const r=panel.getBoundingClientRect(), titleRect=title.getBoundingClientRect(), pRect=p.getBoundingClientRect();
      const output={tests,titleSize:parseFloat(view.getComputedStyle(title).fontSize),
        panelWidth:r.width,overflow:doc.documentElement.scrollWidth>doc.documentElement.clientWidth,
        textWithinPanel:titleRect.left>=r.left && titleRect.right<=r.right && pRect.left>=r.left && pRect.right<=r.right &&
          titleRect.top>=r.top && pRect.bottom<=r.bottom};
      frame.remove(); return output;
    }
    const images={}, reports=[];
    for (const viewport of ${JSON.stringify(definition.builder.viewports)}) {
      const a=await captureBuilderImage(initial,viewport), b=await captureBuilderImage(solution,viewport);
      const again=await captureBuilderImage(solution,viewport), alt=await captureBuilderImage(alternative,viewport);
      const mask=await createBuilderMask(a,b), img=new Image(); img.src=mask; await img.decode();
      const canvas=document.createElement("canvas"); canvas.width=viewport.width; canvas.height=viewport.height;
      const ctx=canvas.getContext("2d"); ctx.drawImage(img,0,0);
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      let maskPixels=0; for(let i=3;i<pixels.length;i+=4) if(pixels[i])maskPixels++;
      reports.push({viewport,maskPixels,reproducible:b===again,
        starterVisual:await compareBuilderImages(b,a,mask),solutionVisual:await compareBuilderImages(b,again,mask),
        alternativeVisual:await compareBuilderImages(b,alt,mask),
        starter:await inspect(initial,viewport),solution:await inspect(solution,viewport),alternative:await inspect(alternative,viewport)});
      images[viewport.width]={reference:b,mask};
    }
    const extra=[];
    for(const viewport of [{width:320,height:320},{width:600,height:320},{width:1600,height:320}])
      extra.push({viewport,...await inspect(solution,viewport)});
    const enlarged=await inspect(solution,{width:360,height:320},32);
    const bad={...solution,css:".title { font-size: 32px; }"};
    return {reports,images,extra,enlarged,costs:{initial:measureBudget(initial),solution:measureBudget(solution)},
      budget:scoreLearnerBudget(measureLearnerBudget(level,solution)),
      violations:{initial:findRestrictionViolations(level,initial),solution:findRestrictionViolations(level,solution),
        alternative:findRestrictionViolations(level,alternative),fixed:findRestrictionViolations(level,bad),
        media:findRestrictionViolations(level,{...solution,css:solution.css+"\\n@media (min-width: 1px) { .title { font-size: 16px; } }"})}};
  })()`);
  const { images, ...report } = result;
  if (report.reports.some((item) => !item.maskPixels || item.starterVisual >= 95 ||
      item.solutionVisual !== 100 || item.alternativeVisual !== 100 || !item.reproducible ||
      item.starter.tests[1].passed || item.solution.tests.some((t) => !t.passed) ||
      item.alternative.tests.some((t) => !t.passed) || item.solution.overflow || !item.solution.textWithinPanel) ||
      report.extra.some((item) => item.tests.some((t) => !t.passed) || item.overflow || !item.textWithinPanel) ||
      report.enlarged.tests.some((t) => !t.passed) || report.enlarged.overflow || !report.enlarged.textWithinPanel ||
      ["initial", "solution", "alternative"].some((key) => report.violations[key].length) ||
      ["fixed", "media"].some((key) => !report.violations[key].length) ||
      report.costs.solution.html.spent !== 23 || report.costs.solution.css.spent !== 3 || report.budget !== 100)
    throw new Error(`Isolated capture checks failed: ${JSON.stringify(report)}`);
  await mkdir(path.join(here, "references"), { recursive: true });
  for (const [width, files] of Object.entries(images)) for (const [kind, image] of Object.entries(files))
    await writeFile(path.join(here, "references", `${width}x320-${kind}.png`), Buffer.from(image.split(",")[1], "base64"));
  console.log(JSON.stringify({ capture: report }, null, 2));

  if (process.argv.includes("--ui")) {
    const app = process.env.GEM_RUNNER_APP_URL ?? "http://127.0.0.1:3000";
    const index = JSON.parse(await readFile(path.join(root, "public/game/levels/levels.en-US.json"), "utf8"));
    const world = index.worlds.find((entry) => entry.id === "responsive-functions");
    if (!world) throw new Error("responsive-functions world is missing");
    if (world.levels.some((entry) => entry.id === levelId)) throw new Error("Level is already registered; no override needed");
    const insertion = world.levels.findIndex((entry) => entry.id === "10-02-calculator-causeway") + 1;
    world.levels.splice(insertion, 0, { id: levelId, name: "Festival Fluid Sizing",
      shortDescription: "Make the festival heading fluid across screen sizes.", kind: "builder", version: "1" });
    const inMemoryIndex = Buffer.from(JSON.stringify(index));
    intercept = async ({ requestId, request }) => {
      try {
        const pathname = new URL(request.url).pathname;
        let body, type;
        if (pathname === "/game/levels/levels.en-US.json") {
          body = inMemoryIndex; type = "application/json";
        } else if (pathname.startsWith(`/game/levels/${levelId}/`)) {
          const relative = pathname.slice(`/game/levels/${levelId}/`.length);
          if (!/^(?:[a-z0-9.-]+|references\/[a-z0-9.-]+)$/.test(relative)) throw new Error("Unexpected path");
          body = await readFile(path.join(here, relative));
          type = relative.endsWith(".png") ? "image/png" : "text/plain; charset=utf-8";
        } else {
          await send("Fetch.continueRequest", { requestId }); return;
        }
        await send("Fetch.fulfillRequest", { requestId, responseCode: 200,
          responseHeaders: [{ name: "Content-Type", value: type }, { name: "Cache-Control", value: "no-store" }],
          body: body.toString("base64") });
      } catch (error) {
        console.error("Intercept failed:", error);
        await send("Fetch.failRequest", { requestId, errorReason: "Failed" });
      }
    };
    await send("Fetch.enable", { patterns: [
      { urlPattern: "*/game/levels/levels.en-US.json*" },
      { urlPattern: `*/game/levels/${levelId}/*` },
    ] });
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: `${app}/gem-runner/en-US/responsive-functions/${levelId}/?store=` });
    await send("Page.bringToFront");
    const wait = `const sleep=ms=>new Promise(r=>setTimeout(r,ms));`;
    const ready = await evaluate(`(async()=>{${wait}for(let i=0;i<200;i++){
      if(document.querySelector('[data-tour="builder-check"] button') &&
         document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot?.querySelector("section.present"))return true;
      await sleep(200)}return {text:document.body.innerText.slice(0,1200),hidden:document.hidden}})()`);
    if (ready !== true) throw new Error(`Player did not load: ${JSON.stringify({ready,exceptions})}`);
    await evaluate(`(async()=>{${wait}await sleep(800);document.querySelector(".driver-popover-close-btn")?.click();await sleep(300)})()`);
    const decks = await evaluate(`(async()=>{${wait}
      const root=()=>document.querySelector('[data-tour="builder-lesson"] .presentationPreview').firstElementChild.shadowRoot;
      const slides=[];
      for(let n=0;n<6;n++){
        const section=root().querySelector("section.present"), answer=section.querySelector(".qa.answer");
        const hidden=answer?!answer.classList.contains("visible"):null;
        for(let i=0;answer&&!answer.classList.contains("visible")&&i<10;i++){root().querySelector(".navigate-right").click();await sleep(180)}
        slides.push({text:section.innerText.slice(0,90),question:!!answer,hidden,revealed:answer?answer.classList.contains("visible"):null,
          rendered:!!section.querySelector(".rendered-result"),bars:section.querySelectorAll(".example-bar").length});
        for(let i=0;n<5&&root().querySelector("section.present")===section&&i<12;i++){root().querySelector(".navigate-right").click();await sleep(180)}
      }
      document.querySelector('[data-tour="builder-objective"] button').click();await sleep(700);
      return {slides,objective:root().querySelector("section.present")?.innerText,
        objectiveSlides:root().querySelectorAll(".slides > section").length};
    })()`);
    if (decks.slides.length !== 6 || decks.slides.filter((slide) => slide.question).length !== 2 ||
        decks.slides.some((slide) => slide.question && (!slide.hidden || !slide.revealed)) ||
        decks.slides[2].bars !== 3 || decks.objectiveSlides !== 5 || !decks.objective.includes("festival heading"))
      throw new Error(`Deck verification failed: ${JSON.stringify(decks)}`);
    const responsive = [];
    for (const viewport of [{width:390,height:844},{width:768,height:1024}]) {
      await send("Emulation.setDeviceMetricsOverride", { ...viewport, deviceScaleFactor: 1, mobile: false });
      await new Promise((resolve) => setTimeout(resolve, 400));
      responsive.push(await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
        editor:!!document.querySelector('[data-tour="builder-editor"]'),
        deck:!!document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot?.querySelector("section.present")})`));
    }
    await send("Emulation.setDeviceMetricsOverride", { width:1440,height:900,deviceScaleFactor:1,mobile:false });
    await new Promise((resolve) => setTimeout(resolve, 500));
    const check = async () => {
      await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
      return evaluate(`(async()=>{${wait}for(let i=0;i<150;i++){const e=document.querySelector('[aria-label^="Final score "]');
        if(e)return {total:e.getAttribute("aria-label"),text:document.querySelector('[aria-label="Results"]')?.innerText};
        const error=document.querySelector('[role="alert"]');if(error?.textContent?.includes("not accepted"))throw Error(error.textContent);
        await sleep(200)}throw Error("No design result: "+document.body.innerText.slice(-1200))})()`);
    };
    const starterUi = await check();
    await evaluate(`document.querySelector('[aria-label="Close results"]').click(); document.querySelector('[aria-label^="CSS tab"]').click()`);
    await evaluate(`(async()=>{${wait}for(let i=0;i<100;i++){const e=document.querySelector('[aria-label="Editor content"]'),
      lines=document.querySelector(".monaco-editor .view-lines");if(e&&lines?.textContent?.includes(".title")){e.focus();return true}await sleep(100)}throw Error("CSS editor missing")})()`);
    await send("Input.dispatchKeyEvent", { type:"keyDown",key:"a",code:"KeyA",modifiers:4,windowsVirtualKeyCode:65 });
    await send("Input.dispatchKeyEvent", { type:"keyUp",key:"a",code:"KeyA",modifiers:4,windowsVirtualKeyCode:65 });
    await send("Input.insertText", { text:solution });
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const solutionUi = await check();
    if (starterUi.total.includes("100 percent") || !solutionUi.total.includes("100 percent") ||
        !solutionUi.text.includes("360 × 320") || !solutionUi.text.includes("800 × 320") ||
        (solutionUi.text.match(/100\.0%/g) ?? []).length < 3)
      throw new Error(`Unexpected player results: ${JSON.stringify({starterUi,solutionUi})}`);
    console.log(JSON.stringify({ui:{ready,decks,responsive,starterUi,solutionUi,exceptions}},null,2));
  }
} finally {
  socket?.close();
  if (chrome.exitCode === null) { chrome.kill(); await new Promise((resolve) => chrome.once("exit", resolve)); }
  server.close();
  await rm(profile, { recursive:true, force:true });
}

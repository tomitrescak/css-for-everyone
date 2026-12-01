// Reproduce the app renderer's captures in a task-specific Chrome profile.
// Run from the repository root; pass --ui to also exercise the campaign UI.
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
const profile = await mkdtemp(path.join(tmpdir(), "festival-cards-builder-"));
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
  const consoleErrors = [];
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === "Runtime.exceptionThrown") exceptions.push(message.params.exceptionDetails.text);
    if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description).join(" "));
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
  const bothMargins = solution.replace("  margin: 0;\n}", "  margin: 0 0 24px;\n}").replace("margin-top: 24px", "margin-top: 0");
  const oldPrefix = `.festival-page {
  padding: 16px;
  color: #24213d;
  background: #fff8e8;
}
.festival-page h1 {
  margin: 0 0 16px;
  font-size: 24px;
  line-height: 1.2;
}
`;
  const oldHtml = `<main class="festival-page">
  <h1>Festival cards</h1>
  <article class="card"><h2>Lantern walk</h2><p>Meet at dusk.</p></article>
  <article class="card"><h2>Music garden</h2><p>Bring a picnic.</p></article>
</main>`;
  const oldCss = oldPrefix + `.card { background: #fff3c4; padding: 0; border: 0; margin: 0; }
.card h2, .card p { margin: 0; font-size: 16px; line-height: 24px; }
.card + .card { margin-top: 0; }
`;
  const childMargin = oldPrefix + `.card { background: #fff3c4; border: 2px solid #624b98; margin: 0 0 24px; }
.card h2, .card p { margin: 0 16px; font-size: 16px; line-height: 24px; }
.card h2 { margin-top: 16px; }
.card p { margin-bottom: 16px; }
`;
  const childPadding = oldPrefix + `.card { background: #fff3c4; padding: 0; border: 2px solid #624b98; margin: 0 0 24px; }
.card h2, .card p { margin: 0; font-size: 16px; line-height: 24px; padding: 0 16px; }
.card h2 { padding-top: 16px; }
.card p { padding-bottom: 16px; }
`;
  const compactMimic = childMargin.replace("  color: #24213d;\n", "").replace("  line-height: 1.2;\n", "").replace("margin: 0 0 16px;", "margin: 0 0 16.8px;");
  const targetedMargin = solution.replace("padding: 16px", "padding: 0") + `
.card h2, .card p { margin: 0 16px !important; }
.card h2 { margin-top: 16px !important; }
.card p { margin-bottom: 16px !important; }
`;
  const targetedPadding = solution.replace("padding: 16px", "padding: 0") + `
.card h2, .card p { padding: 0 16px !important; }
.card h2 { padding-top: 16px !important; }
.card p { padding-bottom: 16px !important; }
`;
  const matrixCss = {
    equivalent: solution.replace("padding: 16px;\n  border: 2px solid #624b98;", "PADDING: calc(8px + 8px) !important;\n  border: 2px solid rgb(98, 75, 152) !important;"),
    oneSided: solution.replace("padding: 16px;\n  border:", "padding: 16px 16px 16px 0;\n  border:"),
    wrongBorder: solution.replace("#624b98", "purple"),
    overBudget: `${solution}\n.card { padding: 16px; }\n`,
    borderMimic: solution.replace("padding: 16px;", "padding: 0;").replace("2px solid #624b98", "18px solid #fff3c4"),
  };
  const definition = parse(await readFile(path.join(here, "level.yaml"), "utf8"));
  const test = stripTypeScriptTypes((await readFile(path.join(here, "index.test.ts"), "utf8")).replace(/^import .*;\n/gm, ""));
  const result = await evaluate(`(async () => {
    const {builderDocument,captureBuilderImage,createBuilderMask,compareBuilderImages} = await import("/builder-rendering");
    const {measureBudget,measureLearnerBudget,scoreLearnerBudget,findRestrictionViolations} = await import("/game-rules");
    const initial={html:${JSON.stringify(html)},css:${JSON.stringify(starter)}};
    const solution={html:initial.html,css:${JSON.stringify(solution)}};
    const alternate={html:initial.html,css:${JSON.stringify(bothMargins)}};
    const mimics={childMargin:{html:initial.html,css:${JSON.stringify(childMargin)}},childPadding:{html:initial.html,css:${JSON.stringify(childPadding)}},compactMimic:{html:initial.html,css:${JSON.stringify(compactMimic)}},targetedMargin:{html:initial.html,css:${JSON.stringify(targetedMargin)}},targetedPadding:{html:initial.html,css:${JSON.stringify(targetedPadding)}}};
    const matrix=${JSON.stringify(matrixCss)};
    const level={initial,scoring:${JSON.stringify(definition.scoring)},restrictions:${JSON.stringify(definition.restrictions)}};
    async function inspect(source,viewport) {
      const frame=document.createElement("iframe"); frame.srcdoc=builderDocument(source,viewport,"3");
      frame.style.cssText="width:"+viewport.width+"px;height:"+viewport.height+"px;border:0";
      document.body.appendChild(frame); await new Promise(resolve=>frame.onload=resolve);
      const doc=frame.contentDocument, results=[];
      const assert={equal(a,b){if(a!==b)throw Error("Expected "+b+", got "+a)}};
      const it=(name,fn)=>{try{fn();results.push({name,passed:true})}catch(e){results.push({name,passed:false,error:e.message})}};
      new Function("container","assert","it",${JSON.stringify(test)})(doc.body,assert,it);
      const cards=[...doc.querySelectorAll(".card")], heading=doc.querySelector("h1");
      const details=cards.map(card=>{const r=card.getBoundingClientRect(),s=frame.contentWindow.getComputedStyle(card);return {x:r.x,y:r.y,width:r.width,height:r.height,padding:s.padding,border:s.border,boxSizing:s.boxSizing,contentWidth:r.width-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)-parseFloat(s.borderLeftWidth)-parseFloat(s.borderRightWidth)}});
      const gap=cards[1].getBoundingClientRect().top-cards[0].getBoundingClientRect().bottom;
      const output={tests:results,cards:details,gap,heading:heading.textContent,scrollWidth:doc.documentElement.scrollWidth,clientWidth:doc.documentElement.clientWidth};
      frame.remove(); return output;
    }
    const images={}, reports=[];
    for (const viewport of ${JSON.stringify(definition.builder.viewports)}) {
      const a=await captureBuilderImage(initial,viewport,"3"), b=await captureBuilderImage(solution,viewport,"3"), again=await captureBuilderImage(solution,viewport,"3");
      const mask=await createBuilderMask(a,b), alt=await captureBuilderImage(alternate,viewport,"3");
      const img=new Image(); img.src=mask; await img.decode(); const canvas=document.createElement("canvas"); canvas.width=viewport.width; canvas.height=viewport.height; const ctx=canvas.getContext("2d"); ctx.drawImage(img,0,0);
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data; let maskPixels=0; for(let i=3;i<pixels.length;i+=4) if(pixels[i])maskPixels++;
      const mimicResults={};
      for (const [name,source] of Object.entries(mimics)) {
        const pixelScore=await compareBuilderImages(b,await captureBuilderImage(source,viewport,"3"),mask);
        const budgetScore=scoreLearnerBudget(measureLearnerBudget(level,source));
        mimicResults[name]={pixelScore,budgetScore,total:Math.round((pixelScore*2+budgetScore)/3),inspection:await inspect(source,viewport),violations:findRestrictionViolations(level,source),cost:measureBudget(source).css.spent};
      }
      const matrixResults={};
      for (const [name,css] of Object.entries(matrix)) {
        const source={html:initial.html,css};
        const pixelScore=await compareBuilderImages(b,await captureBuilderImage(source,viewport,"3"),mask);
        const budgetScore=scoreLearnerBudget(measureLearnerBudget(level,source));
        matrixResults[name]={pixelScore,budgetScore,total:Math.round((pixelScore*2+budgetScore)/3),cost:measureBudget(source).css.spent,violations:findRestrictionViolations(level,source)};
      }
      reports.push({viewport,starterScore:await compareBuilderImages(b,a,mask),solutionScore:await compareBuilderImages(b,again,mask),alternateScore:await compareBuilderImages(b,alt,mask),reproducible:b===again,maskPixels,starter:await inspect(initial,viewport),solution:await inspect(solution,viewport),alternate:await inspect(alternate,viewport),mimics:mimicResults,matrix:matrixResults});
      images[viewport.width]={reference:b,mask};
    }
    return {reports,images,costs:{initial:measureBudget(initial),solution:measureBudget(solution),alternate:measureBudget(alternate)},budget:scoreLearnerBudget(measureLearnerBudget(level,solution)),violations:{initial:findRestrictionViolations(level,initial),solution:findRestrictionViolations(level,solution),alternate:findRestrictionViolations(level,alternate),invalidSelector:findRestrictionViolations(level,{...solution,css:solution.css+"\\n* { margin: 0; }"}),removedFirst:findRestrictionViolations(level,{...solution,css:solution.css+"\\n.card:first-of-type { margin-bottom: 24px; }"}),invalidProperty:findRestrictionViolations(level,{...solution,css:solution.css+"\\n.card { position: absolute; }"}),atRule:findRestrictionViolations(level,{...solution,css:solution.css+"\\n@media (min-width: 1px) { .card { padding: 0; } }"})}};
  })()`);
  const { images, ...report } = result;
  for (const item of report.reports) {
    if (!item.maskPixels || item.starterScore >= 100 || item.solutionScore !== 100 || Math.round((item.alternateScore*2+100)/3) !== 100 || !item.reproducible ||
      item.starter.tests[1].passed || item.solution.tests.some((t) => !t.passed) || item.alternate.tests.some((t) => !t.passed) ||
      Object.values(item.mimics).some((m) => !m.violations.length) ||
      item.matrix.equivalent.total !== 100 || Object.values(item.matrix).some((entry) => entry.violations.length) ||
      ["oneSided", "wrongBorder", "overBudget", "borderMimic"].some((key) => item.matrix[key].total >= 100)) {
      throw new Error(`Capture check failed: ${JSON.stringify(report)}`);
    }
  }
  if (["initial", "solution", "alternate"].some((key) => report.violations[key].length) ||
      ["invalidSelector", "removedFirst", "invalidProperty", "atRule"].some((key) => !report.violations[key].length) ||
      report.budget !== 100) throw new Error(JSON.stringify(report));
  await mkdir(path.join(here, "references"), { recursive: true });
  for (const [width, files] of Object.entries(images)) for (const [kind, image] of Object.entries(files)) {
    await writeFile(path.join(here, "references", `${width}x500-${kind}.png`), Buffer.from(image.split(",")[1], "base64"));
  }
  console.log(JSON.stringify(report, null, 2));
  if (process.argv.includes("--ui")) {
    const app = process.env.GEM_RUNNER_APP_URL ?? "http://127.0.0.1:3000";
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: `${app}/gem-runner/en-US/boxes-and-decorations/04-03-builder-festival-cards-space-to-breathe/` });
    await send("Page.bringToFront");
    const wait = `const sleep=ms=>new Promise(r=>setTimeout(r,ms));`;
    const ready = await evaluate(`(async()=>{${wait} for(let i=0;i<200;i++){if(document.querySelector('[data-tour="builder-check"] button') && document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot?.querySelector("section.present"))return true; await sleep(200)}return {text:document.body.innerText.slice(0,1000),hidden:document.hidden,resources:performance.getEntriesByType("resource").slice(-15).map(e=>e.name)}})()`);
    if (ready !== true) throw new Error(`Builder did not load: ${JSON.stringify({ready,exceptions,consoleErrors})}`);
    await evaluate(`(async()=>{${wait}await sleep(800);document.querySelector(".driver-popover-close-btn")?.click();await sleep(600)})()`);
    const lockedBefore = await evaluate(`(async()=>{${wait}for(let i=0;i<100;i++){const editor=document.querySelector('[aria-label="Editor content"]'),lines=document.querySelector(".monaco-editor .view-lines");if(editor&&lines){editor.focus();return {text:lines.textContent,tab:document.querySelector('[aria-label^="HTML tab"]')?.getAttribute("aria-label")}}await sleep(100)}throw Error("HTML editor missing")})()`);
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
    await send("Input.insertText", { text: "tampered scaffolding" });
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Home", code: "Home", modifiers: 2, windowsVirtualKeyCode: 36 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Home", code: "Home", modifiers: 2, windowsVirtualKeyCode: 36 });
    await new Promise((resolve) => setTimeout(resolve, 400));
    const lockedAfter = await evaluate(`({text:document.querySelector(".monaco-editor .view-lines")?.textContent,models:window.monaco?.editor?.getModels?.().map(m=>({language:m.getLanguageId(),text:m.getValue()}))})`);
    const htmlModel = lockedAfter.models?.find((model) => model.language === "html");
    if (!lockedBefore.tab?.includes("read-only") || (htmlModel ? htmlModel.text !== html : lockedAfter.text?.includes("tampered scaffolding"))) throw Error(`HTML editor was not locked: ${JSON.stringify({lockedBefore,lockedAfter})}`);
    const decks = await evaluate(`(async()=>{${wait}
      const root=()=>document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot;
      const steps=[]; for(let slide=0;slide<8;slide++){const section=root().querySelector("section.present"), answer=section.querySelector(".qa.answer"), before=answer?.classList.contains("visible"); if(answer){root().querySelector(".navigate-right").click();await sleep(250)}
      steps.push({text:section.innerText.slice(0,80),question:!!answer,hidden:answer?!before:null,revealed:answer?answer.classList.contains("visible"):null,rendered:!!section.querySelector(".rendered-result")});
      if(slide<7){let i=0;while(root().querySelector("section.present")===section&&i++<10){root().querySelector(".navigate-right").click();await sleep(250)}}}
      document.querySelector('[data-tour="builder-objective"] button').click();await sleep(900);
      const objective=[]; let selfCheck;
      for(let i=0;i<5;i++){const section=root()?.querySelector("section.present"); objective.push(section?.innerText);
        if(i===3){const answer=section.querySelector(".qa.answer"),hidden=answer&&!answer.classList.contains("visible");root().querySelector(".navigate-right").click();await sleep(250);selfCheck={hidden,revealed:answer?.classList.contains("visible")}}
        if(i<4){root().querySelector(".navigate-right").click();await sleep(250)}}
      return {steps,objective,selfCheck,slides:root()?.querySelectorAll(".slides > section").length};
    })()`);
    if (decks.steps.length !== 8 || decks.steps.filter((step) => step.question).length !== 4 ||
        decks.steps.some((step) => step.question && (!step.hidden || !step.revealed)) ||
        !decks.steps[2].rendered || decks.slides !== 5 ||
        !decks.objective[0]?.includes("16px padding") || !decks.objective[2]?.includes("8") ||
        !decks.selfCheck?.hidden || !decks.selfCheck?.revealed) {
      throw new Error(`Deck check failed: ${JSON.stringify(decks)}`);
    }
    const responsive = [];
    for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }]) {
      await send("Emulation.setDeviceMetricsOverride", { ...viewport, deviceScaleFactor: 1, mobile: false });
      await new Promise((resolve) => setTimeout(resolve, 600));
      responsive.push(await evaluate(`(()=>({width:innerWidth,bodyWidth:document.documentElement.scrollWidth,editor:!!document.querySelector('[data-tour="builder-editor"]'),objective:!!document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot?.querySelector("section.present")}))()`));
    }
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await new Promise((resolve) => setTimeout(resolve, 500));
    await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
    const initialUi = await evaluate(`(async()=>{${wait}for(let i=0;i<150;i++){const e=document.querySelector('[aria-label^="Final score "]');if(e)return {total:e.getAttribute("aria-label"),text:document.querySelector('[aria-label="Results"]')?.innerText};await sleep(200)}throw Error("No starter result: "+document.body.innerText.slice(-1000))})()`);
    await evaluate(`document.querySelector('[aria-label="Close results"]').click(); document.querySelector('[aria-label^="CSS tab"]').click()`);
    await evaluate(`(async()=>{${wait}await sleep(700);for(let i=0;i<100;i++){const e=document.querySelector('[aria-label="Editor content"]'),lines=document.querySelector(".monaco-editor .view-lines");if(e&&lines?.textContent?.trim().startsWith(".card")){e.focus();return true}await sleep(100)}throw Error("CSS editor missing")})()`);
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
    await send("Input.insertText", { text: solution });
    await new Promise((resolve) => setTimeout(resolve, 1300));
    await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
    const solutionUi = await evaluate(`(async()=>{${wait}for(let i=0;i<150;i++){const e=document.querySelector('[aria-label^="Final score "]');if(e)return {total:e.getAttribute("aria-label"),text:document.querySelector('[aria-label="Results"]')?.innerText};await sleep(200)}throw Error("No solution result: "+document.body.innerText.slice(-1000))})()`);
    if (!initialUi.total.includes("93 percent") || !solutionUi.total.includes("100 percent")) throw new Error(`Unexpected campaign scores: ${JSON.stringify({initialUi,solutionUi})}`);
    const mimicUi = {};
    await evaluate(`document.querySelector('[aria-label="Close results"]').click()`);
    for (const [name, css] of Object.entries({ childMargin, childPadding, compactMimic, targetedMargin, targetedPadding })) {
      await evaluate(`document.querySelector('[aria-label="Editor content"]').focus()`);
      await send("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
      await send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
      await send("Input.insertText", { text: css });
      await new Promise((resolve) => setTimeout(resolve, 600));
      await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
      mimicUi[name] = await evaluate(`(async()=>{${wait}for(let i=0;i<50;i++){const error=document.querySelector('[role="alert"]');if(error?.textContent?.includes("not accepted"))return error.textContent;const e=document.querySelector('[aria-label^="Final score "]');if(e)return e.getAttribute("aria-label");await sleep(100)}throw Error("No restriction result: "+document.body.innerText.slice(-1000))})()`);
    }
    if (Object.values(mimicUi).some((message) => !message.includes("not accepted") || !message.includes("allowed selectors"))) throw Error(`Unexpected mimic results: ${JSON.stringify(mimicUi)}`);
    await evaluate(`document.querySelector('[aria-label="Editor content"]').focus()`);
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
    await send("Input.insertText", { text: matrixCss.borderMimic });
    await new Promise((resolve) => setTimeout(resolve, 600));
    await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
    const borderMimicUi = await evaluate(`(async()=>{${wait}for(let i=0;i<150;i++){const e=document.querySelector('[aria-label^="Final score "]');if(e)return {total:e.getAttribute("aria-label"),text:document.querySelector('[aria-label="Results"]')?.innerText};await sleep(200)}throw Error("No border mimic result")})()`);
    if (!borderMimicUi.total.includes("98 percent")) throw Error(`Unexpected border mimic: ${JSON.stringify(borderMimicUi)}`);
    await evaluate(`document.querySelector('[aria-label="Close results"]').click()`);
    await evaluate(`document.querySelector('[aria-label="Editor content"]').focus()`);
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
    await send("Input.insertText", { text: solution });
    await evaluate(`document.querySelector('[data-tour="builder-blueprints"] button').click()`);
    const inspectorStart = await evaluate(`(async()=>{${wait}await sleep(700);document.querySelector('[data-tour="builder-grid"] [data-grid-size="0"]').click(); const b=document.querySelector('[data-tour="builder-box"]');b.click();await sleep(500);
      const canvas=document.querySelector('canvas[class*="boxModelLayer"]');const ctx=canvas?.getContext("2d");const data=ctx?.getImageData(0,0,canvas.width,canvas.height).data;let colored=0;if(data)for(let i=3;i<data.length;i+=4)if(data[i])colored++;
      const pressed=b.getAttribute("aria-pressed"); const el=document.querySelector('[class*="inspectorSurface"]'), r=el.getBoundingClientRect();
      const frame=document.querySelector('iframe[title="Reference layout for the box model"]'), cards=[...frame.contentDocument.querySelectorAll(".card")], a=cards[0].getBoundingClientRect(), c=cards[1].getBoundingClientRect();
      const start={x:r.left+r.width*.5,y:r.top+a.bottom*r.height/500},end={x:r.left+r.width*.5,y:r.top+c.top*r.height/500};
      return {pressed,colored,start,end,gap:c.top-a.bottom,hit:document.elementFromPoint(start.x,start.y)?.outerHTML.slice(0,200),rect:{left:r.left,top:r.top,width:r.width,height:r.height}};
    })()`);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...inspectorStart.start });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", ...inspectorStart.start, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...inspectorStart.end, button: "left", buttons: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...inspectorStart.end, button: "left", clickCount: 1 });
    const inspectorEnd = await evaluate(`(async()=>{${wait}await sleep(300);const marquee=document.querySelector('[aria-label="Marquee size"]')?.textContent;document.querySelector('[data-tour="builder-box"]').click();await sleep(800);return {marquee,off:document.querySelector('[data-tour="builder-box"]').getAttribute("aria-pressed"),text:document.body.innerText.slice(0,400)}})()`);
    const inspector = {...inspectorStart,...inspectorEnd};
    if (inspector.pressed !== "true" || inspector.off !== "false" || !inspector.colored || inspector.gap !== 24 || !inspector.marquee) throw Error(`Inspector check failed: ${JSON.stringify(inspector)}`);
    // Test only this disposable profile's old saved code; never alter a shared store.
    await evaluate(`localStorage.setItem("gem-runner-user-state-v1:en-US",JSON.stringify({progress:{},solutions:{"04-03-builder-festival-cards-space-to-breathe":{html:${JSON.stringify(oldHtml)},css:${JSON.stringify(oldCss)}}}}))`);
    await send("Page.reload");
    const stale = await evaluate(`(async()=>{${wait}for(let i=0;i<200;i++){if(document.querySelector('[data-tour="builder-check"] button'))break;await sleep(200)}
      await sleep(900);document.querySelector('[data-tour="builder-preview"] > button:first-child').click();await sleep(800);
      const frame=document.querySelector('iframe[title="Your responsive design preview"]');const doc=frame?.contentDocument;
      const before={hasFixedStyle:!!doc?.body.querySelector("style"),heading:doc?.querySelector("h1")?.textContent};
      document.querySelector('[data-tour="builder-check"] button').click();await sleep(300);
      return {...before,alert:document.querySelector('[role="alert"]')?.textContent,htmlTab:document.querySelector('[aria-label^="HTML tab"]')?.getAttribute("aria-label")};
    })()`);
    if (stale.hasFixedStyle || !stale.htmlTab?.includes("read-only") || !stale.alert?.includes("not accepted")) throw Error(`Unexpected saved-code compatibility result: ${JSON.stringify(stale)}`);
    console.log(JSON.stringify({ready,htmlLocked:lockedBefore.tab,htmlModelChecked:!!htmlModel,decks,responsive,initialUi,solutionUi,mimicUi,borderMimicUi,inspector,stale,exceptions,consoleErrors},null,2));
  }
} finally {
  socket?.close();
  if (chrome.exitCode === null) { chrome.kill(); await new Promise((resolve) => chrome.once("exit", resolve)); }
  server.close();
  await rm(profile, { recursive: true, force: true });
}

// Isolated Chrome and the app's actual builder renderer; no shared browser data.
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
const profile = await mkdtemp(path.join(tmpdir(), "festival-spotlight-chrome-"));
const modules = new Set(["builder-rendering", "content-version", "game-rules", "selector-rules"]);
const server = createServer(async (req, res) => {
  try {
    const name = new URL(req.url, "http://localhost").pathname.slice(1).replace(/\.ts$/, "");
    if (!name) {
      res.setHeader("Content-Type", "text/html");
      res.end('<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"html2canvas":"/html2canvas.js"}}</script>');
    } else if (name === "html2canvas.js") {
      res.setHeader("Content-Type", "text/javascript");
      res.end(await readFile(path.join(root, "node_modules/html2canvas/dist/html2canvas.esm.js")));
    } else if (modules.has(name)) {
      res.setHeader("Content-Type", "text/javascript");
      res.end(stripTypeScriptTypes(await readFile(path.join(root, "app", `${name}.ts`), "utf8")));
    } else {
      res.statusCode = 404;
      res.end("Not found");
    }
  } catch (error) {
    res.statusCode = 500;
    res.end(String(error));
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
  if (!debugPort) throw Error("Isolated Chrome did not start");
  const target = await (await fetch(`http://127.0.0.1:${debugPort}/json/new?http://127.0.0.1:${port}/`, { method: "PUT" })).json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map(), exceptions = [], errors = [];
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === "Runtime.exceptionThrown") exceptions.push(message.params.exceptionDetails.text);
    if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") errors.push(message.params.args.map((arg) => arg.value ?? arg.description).join(" "));
    if (!message.id || !pending.has(message.id)) return;
    const request = pending.get(message.id); pending.delete(message.id);
    if (message.error) request.reject(Error(message.error.message)); else request.resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const next = ++id; pending.set(next, { resolve, reject }); socket.send(JSON.stringify({ id: next, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  const tab = async () => {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  };
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.navigate", { url: `http://127.0.0.1:${port}/` });
  await send("Page.bringToFront");
  await new Promise((resolve) => setTimeout(resolve, 500));
  const html = await readFile(path.join(here, "index.html"), "utf8");
  const initialCss = await readFile(path.join(here, "index.css"), "utf8");
  const solutionCss = await readFile(path.join(here, "solution.css"), "utf8");
  const definition = parse(await readFile(path.join(here, "level.yaml"), "utf8"));
  const test = stripTypeScriptTypes((await readFile(path.join(here, "index.test.ts"), "utf8")).replace(/^import .*;\n/gm, ""));
  const capture = await evaluate(`(async () => {
    const r = await import("/builder-rendering"), g = await import("/game-rules");
    const initial = {html:${JSON.stringify(html)},css:${JSON.stringify(initialCss)}};
    const solution = {html:initial.html,css:${JSON.stringify(solutionCss)}};
    const level = {initial,scoring:${JSON.stringify(definition.scoring)},restrictions:${JSON.stringify(definition.restrictions)}};
    const alternate = {...solution, css:solution.css.replace("#00000033", "rgba(0, 0, 0, 0.2)")};
    const withoutFocus = {...solution, css:solution.css.replace(/\\.event-link:focus-visible\\s*\\{[^}]*\\}/, "")};
    const invalid = {...solution, css:solution.css + "\\n.card p { color: red; }"};
    const outputs = [], images = {};
    for (const viewport of ${JSON.stringify(definition.builder.viewports)}) {
      const a = await r.captureBuilderImage(initial, viewport), b = await r.captureBuilderImage(solution, viewport);
      const mask = await r.createBuilderMask(a, b);
      const testSource = async (source) => {
        const frame = document.createElement("iframe"); frame.srcdoc = r.builderDocument(source, viewport);
        document.body.appendChild(frame); await new Promise(resolve => frame.onload = resolve);
        const results = [];
        const assert = {equal(a,b){if(a!==b) throw Error("expected " + b + ", got " + a)}};
        const it = (name, fn) => {try {fn(); results.push({name,passed:true})} catch(e) {results.push({name,passed:false,error:e.message})}};
        new Function("container","assert","it",${JSON.stringify(test)})(frame.contentDocument.body, assert, it);
        frame.remove(); return results;
      };
      outputs.push({viewport, initialScore:await r.compareBuilderImages(b,a,mask),
        solutionScore:await r.compareBuilderImages(b,await r.captureBuilderImage(solution,viewport),mask),
        alternateScore:await r.compareBuilderImages(b,await r.captureBuilderImage(alternate,viewport),mask),
        withoutFocusScore:await r.compareBuilderImages(b,await r.captureBuilderImage(withoutFocus,viewport),mask),
        initialTests:await testSource(initial), solutionTests:await testSource(solution)});
      images[viewport.width] = {reference:b,mask};
    }
    return {outputs, images, initialBudget:g.measureBudget(initial), solutionBudget:g.measureBudget(solution),
      violations:{initial:g.findRestrictionViolations(level,initial),solution:g.findRestrictionViolations(level,solution),
      alternate:g.findRestrictionViolations(level,alternate),invalid:g.findRestrictionViolations(level,invalid)}};
  })()`);
  const { images, ...report } = capture;
  if (report.outputs.some((o) => o.initialScore >= 100 || o.solutionScore !== 100 || o.alternateScore !== 100 ||
      o.initialTests[1].passed || o.solutionTests.some((t) => !t.passed)) ||
      report.initialBudget.html.spent !== 60 || report.initialBudget.css.spent !== 9 || report.solutionBudget.css.spent !== 10 ||
      report.violations.initial.length || report.violations.solution.length || report.violations.alternate.length || !report.violations.invalid.length) {
    throw Error(`Capture or test failed: ${JSON.stringify(report)}`);
  }
  const focusReports = [];
  for (const viewport of definition.builder.viewports) {
    await evaluate(`(async()=>{
      const r=await import("/builder-rendering");
      document.body.innerHTML="";
      const frame=document.createElement("iframe"); frame.id="focus-frame"; frame.style.cssText="width:${viewport.width}px;height:${viewport.height}px;border:0";
      frame.srcdoc=r.builderDocument({html:${JSON.stringify(html)},css:${JSON.stringify(solutionCss)}},${JSON.stringify(viewport)});
      document.body.appendChild(frame); await new Promise(resolve=>frame.onload=resolve);
      const doc=frame.contentDocument; window.beforeRects=[...doc.querySelectorAll("h1,.card,h2,p,a")].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
      frame.contentWindow.focus();
    })()`);
    const links = [];
    for (let i = 0; i < 2; i++) {
      await tab();
      links.push(await evaluate(`(()=>{
        const frame=document.querySelector("#focus-frame"), doc=frame.contentDocument, link=doc.activeElement;
        const style=frame.contentWindow.getComputedStyle(link), card=link.closest(".card"), rect=link.getBoundingClientRect(), c=card?.getBoundingClientRect();
        const after=[...doc.querySelectorAll("h1,.card,h2,p,a")].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
        return {tag:link.tagName,href:link.getAttribute("href"),target:!!doc.querySelector(link.getAttribute("href")||"x"),
          focusVisible:link.matches(":focus-visible"), outline:style.outline,offset:style.outlineOffset,
          inside:!!c && rect.left-6>=c.left && rect.right+6<=c.right && rect.top-6>=c.top && rect.bottom+6<=c.bottom,
          unchanged:JSON.stringify(window.beforeRects)===JSON.stringify(after),
          scrollWidth:doc.documentElement.scrollWidth,clientWidth:doc.documentElement.clientWidth};
      })()`));
    }
    focusReports.push({viewport,links});
  }
  if (focusReports.some(({links}) => links.length !== 2 || links.some((link, index) =>
    link.tag !== "A" || link.href !== ["#lantern-walk", "#music-garden"][index] || !link.target ||
    !link.focusVisible || link.outline !== "rgb(36, 33, 61) solid 3px" || link.offset !== "3px" ||
    !link.inside || !link.unchanged || link.scrollWidth !== link.clientWidth))) throw Error(`Tab focus failed: ${JSON.stringify(focusReports)}`);
  await mkdir(path.join(here, "references"), { recursive: true });
  for (const [width, files] of Object.entries(images)) for (const [kind, image] of Object.entries(files)) {
    await writeFile(path.join(here, "references", `${width}x500-${kind}.png`), Buffer.from(image.split(",")[1], "base64"));
  }
  if (exceptions.length || errors.length) throw Error(`Browser errors: ${JSON.stringify({exceptions,errors})}`);
  console.log(JSON.stringify({ ...report, focusReports, exceptions, errors }, null, 2));
  if (process.argv.includes("--ui")) {
    const app = process.env.GEM_RUNNER_APP_URL ?? "http://127.0.0.1:31419";
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: `${app}/gem-runner/en-US/boxes-and-decorations/04-08-builder-festival-card-spotlight/` });
    await send("Page.bringToFront");
    const sleep = "const sleep=ms=>new Promise(r=>setTimeout(r,ms));";
    const ready = await evaluate(`(async()=>{${sleep}
      for(let i=0;i<180;i++){
        if(document.querySelector('[data-tour="builder-check"] button') &&
          document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot?.querySelector("section.present")) return true;
        await sleep(200);
      }
      return {text:document.body.innerText.slice(0,1000),hidden:document.hidden};
    })()`);
    if (ready !== true) throw Error(`Campaign level did not load: ${JSON.stringify({ready,exceptions,errors})}`);
    await evaluate(`(async()=>{${sleep}await sleep(600);document.querySelector(".driver-popover-close-btn")?.click();await sleep(400)})()`);
    const decks = await evaluate(`(async()=>{${sleep}
      const root=()=>document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot;
      const slides=[];
      for(let i=0;i<8;i++){
        const section=root().querySelector("section.present"), answer=section.querySelector(".qa.answer");
        const item={text:section.innerText.slice(0,100),question:!!answer,hidden:answer?!answer.classList.contains("visible"):null,
          rendered:!!section.querySelector(".rendered-result"),button:!!section.querySelector(".action-demo")};
        if(answer){root().querySelector(".navigate-right").click();await sleep(200);item.revealed=answer.classList.contains("visible")}
        slides.push(item);
        if(i<7){let n=0;while(root().querySelector("section.present")===section&&n++<8){root().querySelector(".navigate-right").click();await sleep(200)}}
      }
      document.querySelector('[data-tour="builder-objective"] button').click();await sleep(700);
      const objective=[];
      for(let i=0;i<4;i++){const section=root().querySelector("section.present");objective.push(section.innerText);
        if(i<3){root().querySelector(".navigate-right").click();await sleep(200)}}
      return {slides,objective};
    })()`);
    if (decks.slides.length !== 8 || decks.slides.filter((x) => x.question).length !== 3 ||
      decks.slides.some((x) => x.question && (!x.hidden || !x.revealed)) ||
      !decks.slides[1].rendered || !decks.slides[4].rendered || !decks.slides[6].button ||
      !decks.objective[1]?.includes("does not assess focus")) throw Error(`Deck check failed: ${JSON.stringify(decks)}`);
    const responsive = [];
    for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }]) {
      await send("Emulation.setDeviceMetricsOverride", { ...viewport, deviceScaleFactor: 1, mobile: false });
      await new Promise((resolve) => setTimeout(resolve, 600));
      responsive.push(await evaluate(`(async()=>{${sleep}
        const root=()=>document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot;
        const result={width:innerWidth,scrollWidth:document.documentElement.scrollWidth,editor:!!document.querySelector('[data-tour="builder-editor"]'),decks:[]};
        for(const [tab,count] of [["tutorial",8],["objective",4]]){
          document.querySelector('[data-tour="builder-'+tab+'"] button').click();await sleep(600);
          const titles=[],overflows=[];
          for(let i=0;i<count;i++){
            const section=root()?.querySelector("section.present"), host=document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.getBoundingClientRect();
            if(!section||!host)throw Error("Slide missing at "+innerWidth);
            titles.push(section.querySelector("h1,h2")?.textContent);
            let n=0;while(section.querySelector(".fragment:not(.visible)")&&n++<8){root().querySelector(".navigate-right").click();await sleep(80)}
            for(const e of section.querySelectorAll("h1,h2,p,pre,.qa,.rendered-result,li,blockquote")){
              const b=e.getBoundingClientRect(); if(b.bottom>host.bottom+2||b.top<host.top-2)overflows.push(e.textContent.trim().slice(0,40));
            }
            if(i<count-1){let j=0;while(root().querySelector("section.present")===section&&j++<8){root().querySelector(".navigate-right").click();await sleep(100)}}
          }
          result.decks.push({tab,titles,overflows});
        }
        return result;
      })()`));
    }
    if (responsive.some((r) => !r.editor || r.scrollWidth > r.width || r.decks.some((d) => d.overflows.length || d.titles.some((x) => !x)))) throw Error(`Responsive check failed: ${JSON.stringify(responsive)}`);
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await new Promise((resolve) => setTimeout(resolve, 500));
    await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
    const getScore = `(${`async()=>{${sleep}for(let i=0;i<150;i++){const e=document.querySelector('[aria-label^="Final score "]');if(e)return {total:e.getAttribute("aria-label"),text:document.querySelector('[aria-label="Results"]')?.innerText};await sleep(200)}throw Error("No result: "+document.body.innerText.slice(-1000))}`})()`;
    const initialUi = await evaluate(getScore);
    await evaluate(`document.querySelector('[aria-label="Close results"]').click(); document.querySelector('[aria-label^="CSS tab"]').click()`);
    await evaluate(`(async()=>{${sleep}for(let i=0;i<100;i++){const e=document.querySelector('[aria-label="Editor content"]'),lines=document.querySelector(".monaco-editor .view-lines");if(e&&lines?.textContent?.includes("box-shadow")){e.focus();return}await sleep(100)}throw Error("CSS editor missing")})()`);
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
    await send("Input.insertText", { text: solutionCss });
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
    const solutionUi = await evaluate(getScore);
    if (!solutionUi.total.includes("100 percent") || initialUi.total.includes("100 percent")) throw Error(`Campaign score failure: ${JSON.stringify({initialUi,solutionUi})}`);
    await evaluate(`document.querySelector('[aria-label="Close results"]').click(); document.querySelector('[data-tour="builder-preview"] > button:first-child').click()`);
    await new Promise((resolve) => setTimeout(resolve, 800));
    const uiFocus = [];
    for (const width of [360,640]) {
      await evaluate(`(async()=>{${sleep}
        const b=[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==="${width} × 500");
        if(!b)throw Error("Viewport button missing");b.click();await sleep(700);
        const f=document.querySelector('iframe[title="Your responsive design preview"]');
        if(!f?.contentDocument?.querySelector(".event-link"))throw Error("Live preview missing");
        window.uiBefore=[...f.contentDocument.querySelectorAll("h1,.card,h2,p,a")].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
        f.contentWindow.focus();
      })()`);
      const links = [];
      for (let i=0;i<2;i++) {
        await tab();
        links.push(await evaluate(`(()=>{
          const f=document.querySelector('iframe[title="Your responsive design preview"]'),d=f.contentDocument,e=d.activeElement,s=f.contentWindow.getComputedStyle(e),r=e.getBoundingClientRect(),c=e.closest(".card")?.getBoundingClientRect();
          const after=[...d.querySelectorAll("h1,.card,h2,p,a")].map(x=>{const q=x.getBoundingClientRect();return [q.x,q.y,q.width,q.height]});
          return {href:e.getAttribute("href"),focusVisible:e.matches(":focus-visible"),outline:s.outline,offset:s.outlineOffset,
            inside:!!c&&r.left-6>=c.left&&r.right+6<=c.right&&r.top-6>=c.top&&r.bottom+6<=c.bottom,
            unchanged:JSON.stringify(window.uiBefore)===JSON.stringify(after)};
        })()`));
        const clip = await evaluate(`(()=>{const r=document.querySelector('iframe[title="Your responsive design preview"]').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1}})()`);
        const screenshot = await send("Page.captureScreenshot", {format:"png",clip});
        await writeFile(path.join(tmpdir(), `festival-spotlight-focus-${width}-${i+1}.png`), Buffer.from(screenshot.data,"base64"));
      }
      uiFocus.push({width,links});
    }
    if (uiFocus.some(({links})=>links.some((l,i)=>l.href!==["#lantern-walk","#music-garden"][i]||!l.focusVisible||
        l.outline!=="rgb(36, 33, 61) solid 3px"||l.offset!=="3px"||!l.inside||!l.unchanged)))
      throw Error(`Campaign focus failed: ${JSON.stringify(uiFocus)}`);
    if (exceptions.length || errors.length) throw Error(`Campaign browser errors: ${JSON.stringify({exceptions,errors})}`);
    console.log(JSON.stringify({decks,responsive,initialUi,solutionUi,uiFocus,exceptions,errors},null,2));
  }
} finally {
  socket?.close();
  if (chrome.exitCode === null) { chrome.kill(); await new Promise((resolve) => chrome.once("exit", resolve)); }
  server.close();
  await rm(profile, { recursive: true, force: true });
}

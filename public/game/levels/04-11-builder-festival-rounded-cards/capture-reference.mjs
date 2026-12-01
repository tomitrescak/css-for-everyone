// Uses a private Chrome profile and ephemeral local server, never a shared session.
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
const profile = await mkdtemp(path.join(tmpdir(), "festival-rounded-cards-chrome-"));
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
    } else { res.statusCode = 404; res.end("Not found"); }
  } catch (error) { res.statusCode = 500; res.end(String(error)); }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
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
  const target = await (await fetch(`http://127.0.0.1:${debugPort}/json/new?http://127.0.0.1:${server.address().port}/`, { method: "PUT" })).json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map(), exceptions = [], errors = [];
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.method === "Runtime.exceptionThrown") exceptions.push(m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map((x) => x.value ?? x.description).join(" "));
    if (!m.id || !pending.has(m.id)) return;
    const p = pending.get(m.id); pending.delete(m.id);
    if (m.error) p.reject(Error(m.error.message)); else p.resolve(m.result);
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
  await send("Page.enable"); await send("Runtime.enable"); await send("Page.bringToFront");
  await send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/` });
  await new Promise((resolve) => setTimeout(resolve, 600));
  const html = await readFile(path.join(here, "index.html"), "utf8");
  const initialCss = await readFile(path.join(here, "index.css"), "utf8");
  const solutionCss = await readFile(path.join(here, "solution.css"), "utf8");
  const definition = parse(await readFile(path.join(here, "level.yaml"), "utf8"));
  const test = stripTypeScriptTypes((await readFile(path.join(here, "index.test.ts"), "utf8")).replace(/^import .*;\n/gm, ""));
  const capture = await evaluate(`(async () => {
    const r=await import("/builder-rendering"),g=await import("/game-rules");
    const initial={html:${JSON.stringify(html)},css:${JSON.stringify(initialCss)}};
    const solution={html:initial.html,css:${JSON.stringify(solutionCss)}};
    const level={initial,scoring:${JSON.stringify(definition.scoring)},restrictions:${JSON.stringify(definition.restrictions)}};
    const alt={...solution,css:".card { border-radius: 12px 12px 12px 12px; } .action { border-radius: 6px 6px 6px 6px; }"};
    const bad={...solution,css:solution.css+" .card { width: 10px; }"};
    const outputs=[],images={};
    for(const viewport of ${JSON.stringify(definition.builder.viewports)}) {
      const a=await r.captureBuilderImage(initial,viewport),b=await r.captureBuilderImage(solution,viewport);
      const mask=await r.createBuilderMask(a,b);
      const run=async source=>{
        const frame=document.createElement("iframe"); frame.srcdoc=r.builderDocument(source,viewport); document.body.appendChild(frame);
        await new Promise(resolve=>frame.onload=resolve);
        const doc=frame.contentDocument, results=[];
        const assert={equal(a,b){if(a!==b)throw Error("expected "+b+", got "+a)}};
        const it=(name,fn)=>{try{fn();results.push({name,passed:true})}catch(e){results.push({name,passed:false,error:e.message})}};
        new Function("container","assert","it",${JSON.stringify(test)})(doc.body,assert,it);
        const rects=[...doc.querySelectorAll("h1,.card,h2,p,button")].map(e=>{let b=e.getBoundingClientRect();return [e.textContent.trim(),b.x,b.y,b.width,b.height]});
        frame.remove(); return {results,rects};
      };
      const first=await run(initial),last=await run(solution);
      outputs.push({viewport,initialScore:await r.compareBuilderImages(b,a,mask),solutionScore:await r.compareBuilderImages(b,await r.captureBuilderImage(solution,viewport),mask),
        altScore:await r.compareBuilderImages(b,await r.captureBuilderImage(alt,viewport),mask),first,last});
      images[viewport.width]={reference:b,mask};
    }
    return {outputs,images,initialBudget:g.measureBudget(initial),solutionBudget:g.measureBudget(solution),
      violations:{initial:g.findRestrictionViolations(level,initial),solution:g.findRestrictionViolations(level,solution),alt:g.findRestrictionViolations(level,alt),bad:g.findRestrictionViolations(level,bad)}};
  })()`);
  const { images, ...report } = capture;
  if (report.outputs.some(o => o.initialScore >= 100 || o.solutionScore !== 100 || o.altScore !== 100 ||
      o.first.results[1].passed || o.last.results.some(t => !t.passed) || JSON.stringify(o.first.rects)!==JSON.stringify(o.last.rects)) ||
      report.initialBudget.css.spent !== 6 || report.solutionBudget.css.spent !== 6 || report.initialBudget.html.spent > 60 ||
      report.violations.initial.length || report.violations.solution.length || report.violations.alt.length || !report.violations.bad.length)
    throw Error(`Capture/tests failed: ${JSON.stringify(report)}`);
  const focusReports=[];
  for(const viewport of definition.builder.viewports) {
    await evaluate(`(async()=>{
      const r=await import("/builder-rendering"); document.body.innerHTML="";
      const f=document.createElement("iframe"); f.id="focus-frame"; f.style.cssText="width:${viewport.width}px;height:${viewport.height}px;border:0";
      f.srcdoc=r.builderDocument({html:${JSON.stringify(html)},css:${JSON.stringify(solutionCss)}},${JSON.stringify(viewport)});
      document.body.appendChild(f); await new Promise(resolve=>f.onload=resolve); f.contentWindow.focus();
    })()`);
    const buttons=[];
    for(let i=0;i<2;i++) {
      await tab();
      buttons.push(await evaluate(`(()=>{
        const f=document.querySelector("#focus-frame"),d=f.contentDocument,e=d.activeElement,s=f.contentWindow.getComputedStyle(e),r=e.getBoundingClientRect(),c=e.closest(".card")?.getBoundingClientRect();
        return {tag:e.tagName,text:e.textContent.trim(),focusVisible:e.matches(":focus-visible"),outline:s.outline,offset:s.outlineOffset,
          inside:!!c&&r.left-4>=c.left&&r.right+4<=c.right&&r.top-4>=c.top&&r.bottom+4<=c.bottom,
          noHorizontalOverflow:d.documentElement.scrollWidth===d.documentElement.clientWidth};
      })()`));
      const screenshot=await send("Page.captureScreenshot",{format:"png"});
      await writeFile(path.join(tmpdir(),`festival-rounded-cards-focus-${viewport.width}-${i+1}.png`),Buffer.from(screenshot.data,"base64"));
    }
    focusReports.push({viewport,buttons});
  }
  if(focusReports.some(x=>x.buttons.some((b,i)=>b.tag!=="BUTTON"||b.text!==["Join the walk","See the music"][i]||
      !b.focusVisible||!b.inside||!b.noHorizontalOverflow||b.outline.includes("none")))) throw Error(`Focus failed: ${JSON.stringify(focusReports)}`);
  if(exceptions.length||errors.length) throw Error(`Browser errors: ${JSON.stringify({exceptions,errors})}`);
  await mkdir(path.join(here,"references"),{recursive:true});
  for(const [width,files] of Object.entries(images)) for(const [kind,image] of Object.entries(files))
    await writeFile(path.join(here,"references",`${width}x500-${kind}.png`),Buffer.from(image.split(",")[1],"base64"));
  console.log(JSON.stringify({...report,focusReports,exceptions,errors},null,2));
} finally {
  socket?.close();
  if(chrome.exitCode===null){chrome.kill();await new Promise(resolve=>chrome.once("exit",resolve));}
  server.close();
  await rm(profile,{recursive:true,force:true});
}

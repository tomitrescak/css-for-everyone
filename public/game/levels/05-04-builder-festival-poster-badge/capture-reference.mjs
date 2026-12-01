// Isolated reference generation and checks; never connects to the shared app.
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
const profile = await mkdtemp(path.join(tmpdir(), "festival-poster-badge-"));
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
const chrome = spawn(process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0",
  `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });
let socket;
try {
  let debugPort;
  for (let i = 0; i < 80; i++) {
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
    const message = JSON.parse(data);
    if (message.method === "Runtime.exceptionThrown") exceptions.push(message.params.exceptionDetails.text);
    if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") errors.push(message.params.args.map((x) => x.value ?? x.description).join(" "));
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
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/` });
  await new Promise((resolve) => setTimeout(resolve, 500));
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
    const alternate={...solution,css:".badge { position: absolute; } .poster { position: relative; }"};
    const attacks={
      fixed:{...solution,css:".poster { position: relative; } .badge { position: fixed; }"},
      selector:{...solution,css:solution.css+" h1 { position: relative; }"},
      atRule:{...solution,css:"@media all { .badge { position: absolute; } }"},
      escape:{...solution,css:".post\\\\65 r { position: relative; }"}
    };
    const outputs=[],images={};
    for (const viewport of ${JSON.stringify(definition.builder.viewports)}) {
      const a=await r.captureBuilderImage(initial,viewport),b=await r.captureBuilderImage(solution,viewport);
      const mask=await r.createBuilderMask(a,b);
      const run=async source=>{
        const frame=document.createElement("iframe"); frame.width=viewport.width; frame.height=viewport.height;
        const loaded=new Promise(resolve=>frame.onload=resolve);
        frame.srcdoc=r.builderDocument(source,viewport); document.body.appendChild(frame); await loaded;
        const doc=frame.contentDocument, results=[];
        const assert={equal(a,b){if(a!==b)throw Error("expected "+b+", got "+a)}};
        const it=(name,fn)=>{try{fn();results.push({name,passed:true})}catch(e){results.push({name,passed:false,error:e.message})}};
        new Function("container","assert","it",${JSON.stringify(test)})(doc.body,assert,it);
        const poster=doc.querySelector(".poster"),badge=doc.querySelector(".badge"),title=doc.querySelector("h1"),picture=doc.querySelector(".picture");
        const rect=e=>{const x=e.getBoundingClientRect();return {left:x.left,top:x.top,right:x.right,bottom:x.bottom,width:x.width,height:x.height}};
        const geometry={poster:rect(poster),badge:rect(badge),title:rect(title),picture:rect(picture),scrollWidth:doc.documentElement.scrollWidth};
        badge.textContent="Art Day Festival Celebration and Creative Workshops";
        const long={badge:rect(badge),title:rect(title),scrollWidth:doc.documentElement.scrollWidth,lineHeight:doc.defaultView.getComputedStyle(badge).lineHeight};
        frame.remove(); return {results,geometry,long};
      };
      const first=await run(initial),last=await run(solution);
      outputs.push({viewport,initialScore:await r.compareBuilderImages(b,a,mask),
        solutionScore:await r.compareBuilderImages(b,await r.captureBuilderImage(solution,viewport),mask),
        alternateScore:await r.compareBuilderImages(b,await r.captureBuilderImage(alternate,viewport),mask),first,last});
      images[viewport.width]={reference:b,mask};
    }
    return {outputs,images,initialBudget:g.measureBudget(initial),solutionBudget:g.measureBudget(solution),
      learnerBudget:g.measureLearnerBudget(level,solution),
      violations:{initial:g.findRestrictionViolations(level,initial),solution:g.findRestrictionViolations(level,solution),
        alternate:g.findRestrictionViolations(level,alternate),...Object.fromEntries(Object.entries(attacks).map(([k,v])=>[k,g.findRestrictionViolations(level,v)]))}};
  })()`);
  const { images, ...report } = capture;
  for (const output of report.outputs) {
    const { viewport, initialScore, solutionScore, alternateScore, first, last } = output;
    if (initialScore >= 100 || solutionScore !== 100 || alternateScore !== 100 ||
        first.results[1].passed || last.results.some((test) => !test.passed) ||
        last.geometry.poster.width !== (viewport.width === 360 ? 328 : 480) ||
        last.geometry.badge.bottom > last.geometry.title.top ||
        last.long.badge.height !== 56 || last.long.badge.bottom > last.long.title.top ||
        last.geometry.scrollWidth > viewport.width || last.long.scrollWidth > viewport.width ||
        last.geometry.picture.bottom > viewport.height)
      throw Error(`Geometry, scoring, or structural test failed: ${JSON.stringify(output)}`);
  }
  if (report.initialBudget.css.spent !== 6 || report.solutionBudget.css.spent !== 6 ||
      report.initialBudget.html.spent > 60 || report.violations.initial.length ||
      report.violations.solution.length || report.violations.alternate.length ||
      ["fixed", "selector", "atRule", "escape"].some((key) => !report.violations[key].length) ||
      exceptions.length || errors.length)
    throw Error(`Budget or restriction test failed: ${JSON.stringify({ report, exceptions, errors })}`);
  await mkdir(path.join(here, "references"), { recursive: true });
  for (const [width, files] of Object.entries(images)) for (const [kind, image] of Object.entries(files))
    await writeFile(path.join(here, "references", `${width}x500-${kind}.png`), Buffer.from(image.split(",")[1], "base64"));
  console.log(JSON.stringify({ ...report, exceptions, errors }, null, 2));
} finally {
  socket?.close();
  if (chrome.exitCode === null) {
    chrome.kill();
    await new Promise((resolve) => chrome.once("exit", resolve));
  }
  await new Promise((resolve) => server.close(resolve));
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}

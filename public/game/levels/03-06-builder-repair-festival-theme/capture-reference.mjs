import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../..");
const profile = await mkdtemp(path.join(tmpdir(), "repair-festival-theme-"));
const modules = new Set(["builder-rendering", "content-version", "game-rules", "selector-rules"]);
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
      if (!modules.has(name)) throw new Error("Not found");
      res.setHeader("Content-Type", "text/javascript");
      res.end(stripTypeScriptTypes(await readFile(path.join(root, "app", `${name}.ts`), "utf8")));
    }
  } catch (error) {
    res.statusCode = 404;
    res.end(error instanceof Error ? error.message : "Not found");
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
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      debugPort = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]);
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  if (!debugPort) throw new Error("Chrome did not start");
  const target = await (await fetch(`http://127.0.0.1:${debugPort}/json/new?http://127.0.0.1:${port}/`, { method: "PUT" })).json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  let nextId = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id || !pending.has(message.id)) return;
    const request = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url: `http://127.0.0.1:${port}/` });
  await new Promise((resolve) => setTimeout(resolve, 400));

  const html = JSON.stringify(await readFile(path.join(here, "index.html"), "utf8"));
  const starterCss = JSON.stringify(await readFile(path.join(here, "index.css"), "utf8"));
  const solutionCss = JSON.stringify(await readFile(path.join(here, "solution.css"), "utf8"));
  const testSource = stripTypeScriptTypes((await readFile(path.join(here, "index.test.ts"), "utf8")).replace(/^import .*;\n/gm, ""));
  const expression = `(async () => {
    const {builderDocument,captureBuilderImage,createBuilderMask,compareBuilderImages} = await import("/builder-rendering");
    const {measureBudget} = await import("/game-rules");
    const viewport = {width:360,height:420};
    const initial = {html:${html},css:${starterCss}};
    const solution = {html:${html},css:${solutionCss}};
    const starterImage = await captureBuilderImage(initial,viewport);
    const reference = await captureBuilderImage(solution,viewport);
    const repeated = await captureBuilderImage(solution,viewport);
    const mask = await createBuilderMask(starterImage,reference);
    async function runTests(source) {
      const frame=document.createElement("iframe");
      frame.srcdoc=builderDocument(source,viewport);
      frame.style.cssText="width:360px;height:420px;border:0";
      document.body.appendChild(frame);
      await new Promise(resolve=>frame.onload=resolve);
      const results=[];
      const assert={equal(actual,expected){if(actual!==expected)throw new Error("Expected "+String(expected)+", got "+String(actual))}};
      const it=(name,fn)=>{try{fn();results.push({name,passed:true})}catch(error){results.push({name,passed:false,error:error.message})}};
      new Function("container","assert","it",${JSON.stringify(testSource)})(frame.contentDocument.body,assert,it);
      frame.remove();
      return results;
    }
    return {
      starterScore:await compareBuilderImages(reference,starterImage,mask),
      solutionScore:await compareBuilderImages(reference,repeated,mask),
      reproducible:reference===repeated,
      starterBudget:measureBudget(initial),
      solutionBudget:measureBudget(solution),
      starterTests:await runTests(initial),
      solutionTests:await runTests(solution),
      reference,mask
    };
  })()`;
  const evaluated = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (evaluated.exceptionDetails) throw new Error(evaluated.exceptionDetails.exception?.description ?? evaluated.exceptionDetails.text);
  const { reference, mask, ...report } = evaluated.result.value;
  if (!report.reproducible || report.solutionScore !== 100 || report.starterScore >= 100
    || report.starterBudget.html.spent !== 78 || report.solutionBudget.html.spent !== 78
    || report.starterBudget.css.spent !== 43 || report.solutionBudget.css.spent !== 43
    || report.starterTests.length !== 3 || report.starterTests[0].passed || !report.starterTests[1].passed || report.starterTests[2].passed
    || report.solutionTests.length !== 3 || report.solutionTests.some((test) => !test.passed)) {
    throw new Error(`Reference or acceptance verification failed: ${JSON.stringify(report)}`);
  }
  const references = path.join(here, "references");
  await mkdir(references, { recursive: true });
  await writeFile(path.join(references, "360x420-reference.png"), Buffer.from(reference.split(",")[1], "base64"));
  await writeFile(path.join(references, "360x420-mask.png"), Buffer.from(mask.split(",")[1], "base64"));
  console.log(JSON.stringify({ ...report, reference: "references/360x420-reference.png", mask: "references/360x420-mask.png" }, null, 2));
} finally {
  socket?.close();
  if (chrome.exitCode === null) {
    chrome.kill();
    await new Promise((resolve) => chrome.once("exit", resolve));
  }
  server.close();
  await rm(profile, { recursive: true, force: true });
}

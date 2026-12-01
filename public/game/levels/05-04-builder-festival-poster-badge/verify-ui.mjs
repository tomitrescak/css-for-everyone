// One disposable Chrome session against an independently started app copy.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = process.env.FESTIVAL_POSTER_APP ?? "http://127.0.0.1:31974";
const profile = await mkdtemp(path.join(tmpdir(), "festival-poster-badge-ui-"));
const chrome = spawn(process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0",
  `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });
let socket;
try {
  let port;
  for (let i = 0; i < 80; i++) {
    try { port = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]); break; }
    catch { await new Promise((resolve) => setTimeout(resolve, 100)); }
  }
  if (!port) throw Error("Isolated Chrome did not start");
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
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
  const sleep = "const sleep=ms=>new Promise(r=>setTimeout(r,ms));";
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${app}/gem-runner/en-US/sizing-and-controls/05-04-builder-festival-poster-badge/` });
  await send("Page.bringToFront");
  const ready = await evaluate(`(async()=>{${sleep}
    for(let i=0;i<120;i++){
      if(document.querySelector('[data-tour="builder-check"] button') &&
         document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot?.querySelector("section.present"))return true;
      await sleep(250);
    }
    return {text:document.body.innerText.slice(0,2000),hidden:document.hidden};
  })()`);
  if (ready !== true) throw Error(`Registered level did not load: ${JSON.stringify(ready)}`);
  await evaluate(`(async()=>{${sleep}await sleep(700);document.querySelector(".driver-popover-close-btn")?.click();await sleep(400)})()`);
  const source = await evaluate(`fetch("/game/levels/05-04-builder-festival-poster-badge/index.css?v=1").then(r=>r.text())`);
  if (!source.includes("position: static")) throw Error("Wrong public starter source loaded");
  const decks = [];
  for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    await send("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 1, mobile: false });
    const result = await evaluate(`(async()=>{${sleep}
      const readRoot=()=>document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot;
      const out=[];
      for(const [tab,count] of [["tutorial",11],["objective",6]]){
        document.querySelector('[data-tour="builder-'+tab+'"] button').click();
        await sleep(800);
        const root=readRoot();if(!root)throw Error("Missing deck "+tab);
        const slides=[];
        for(let i=0;i<count;i++){
          const section=root.querySelector("section.present");if(!section)throw Error("Missing slide "+tab+" "+i);
          const answer=section.querySelector(".qa.answer"),q=section.querySelector(".qa.question");
          const entry={title:section.querySelector("h1,h2")?.textContent,question:!!q,rendered:!!section.querySelector(".rendered-result"),
            hidden:answer?!answer.classList.contains("visible"):null,overflows:[]};
          if(answer){root.querySelector(".navigate-right").click();await sleep(250);entry.revealed=answer.classList.contains("visible")}
          const sr=section.getBoundingClientRect();
          for(const node of section.querySelectorAll("h1,h2,p,pre,.qa,.rendered-result,li,blockquote")){
            const r=node.getBoundingClientRect();
            if(r.bottom>sr.bottom+3||r.right>sr.right+3)entry.overflows.push(node.textContent.slice(0,50));
          }
          slides.push(entry);
          if(i<count-1){let steps=0;while(root.querySelector("section.present")===section&&steps++<20){root.querySelector(".navigate-right").click();await sleep(120)}}
        }
        out.push({tab,slides});
      }
      return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,decks:out};
    })()`);
    decks.push(result);
  }
  if (decks.some((x) => x.scrollWidth > x.width || x.decks.some((d) => d.slides.some((s) =>
    !s.title || s.overflows.length || (s.question && (!s.hidden || !s.revealed))))) ||
    decks.some((x) => x.decks[0].slides.filter((s) => s.rendered).length !== 3))
    throw Error(`Deck checks failed: ${JSON.stringify(decks)}`);
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
  const getScore = `(async()=>{${sleep}for(let i=0;i<150;i++){const e=document.querySelector('[aria-label^="Final score "]');if(e)return {total:e.getAttribute("aria-label"),text:document.querySelector('[aria-label="Results"]')?.innerText};await sleep(200)}throw Error("No design score")})()`;
  const initial = await evaluate(getScore);
  await evaluate(`document.querySelector('[aria-label="Close results"]').click();document.querySelector('[aria-label^="CSS tab"]').click()`);
  await evaluate(`(async()=>{${sleep}for(let i=0;i<100;i++){const e=document.querySelector('[aria-label="Editor content"]'),lines=document.querySelector(".monaco-editor .view-lines");if(e&&lines?.textContent?.includes("position")){e.focus();return}await sleep(100)}throw Error("CSS editor missing")})()`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", modifiers: 4, windowsVirtualKeyCode: 65 });
  await send("Input.insertText", { text: await readFile(path.join(here, "solution.css"), "utf8") });
  await new Promise((resolve) => setTimeout(resolve, 1200));
  await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
  const solution = await evaluate(getScore);
  if (initial.total.includes("100 percent") || !solution.total.includes("100 percent"))
    throw Error(`UI score failed: ${JSON.stringify({ initial, solution })}`);
  if (exceptions.length || errors.length) throw Error(`UI errors: ${JSON.stringify({ exceptions, errors })}`);
  console.log(JSON.stringify({ decks, initial, solution, exceptions, errors }, null, 2));
} finally {
  socket?.close();
  if (chrome.exitCode === null) { chrome.kill(); await new Promise((resolve) => chrome.once("exit", resolve)); }
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}

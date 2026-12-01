// Isolated Chrome session against an independently started app copy.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = process.env.FESTIVAL_ROUNDED_APP ?? "http://127.0.0.1:31963";
const profile = await mkdtemp(path.join(tmpdir(), "festival-rounded-ui-chrome-"));
const chrome = spawn(process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0",
  `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });
let socket;
try {
  let port;
  for (let i=0;i<100;i++) {
    try { port=Number((await readFile(path.join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0]); break; }
    catch { await new Promise(resolve=>setTimeout(resolve,100)); }
  }
  if (!port) throw Error("Isolated Chrome did not start");
  const target=await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:"PUT"})).json();
  socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  let id=0; const pending=new Map(),exceptions=[],errors=[];
  socket.onmessage=({data})=>{
    const m=JSON.parse(data);
    if(m.method==="Runtime.exceptionThrown")exceptions.push(m.params.exceptionDetails.text);
    if(m.method==="Runtime.consoleAPICalled"&&m.params.type==="error")errors.push(m.params.args.map(x=>x.value??x.description).join(" "));
    if(!m.id||!pending.has(m.id))return;
    const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);
  };
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}));});
  const evaluate=async expression=>{const r=await send("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;};
  const tab=async()=>{await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});};
  const sleep="const sleep=ms=>new Promise(r=>setTimeout(r,ms));";
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await send("Page.navigate",{url:`${app}/gem-runner/en-US/boxes-and-decorations/04-11-builder-festival-rounded-cards/`});
  await send("Page.bringToFront");
  const ready=await evaluate(`(async()=>{${sleep}
    for(let i=0;i<240;i++){
      if(document.querySelector('[data-tour="builder-check"] button') &&
         document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot?.querySelector("section.present"))return true;
      await sleep(250);
    }
    return {text:document.body.innerText.slice(0,2000),hidden:document.hidden};
  })()`);
  if(ready!==true)throw Error(`Registered level did not load: ${JSON.stringify(ready)}`);
  await evaluate(`(async()=>{${sleep}await sleep(700);document.querySelector(".driver-popover-close-btn")?.click();await sleep(400)})()`);
  const source=await evaluate(`fetch("/game/levels/04-11-builder-festival-rounded-cards/index.css?v=4").then(r=>r.text())`);
  if(!source.includes("border-radius: 0"))throw Error("Wrong public starter source loaded");
  const decks=[];
  for(const size of [{width:1440,height:900},{width:390,height:844},{width:768,height:1024}]) {
    await send("Emulation.setDeviceMetricsOverride",{...size,deviceScaleFactor:1,mobile:false});
    const result=await evaluate(`(async()=>{${sleep}
      const readRoot=()=>document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot;
      const out=[];
      for(const tab of ["tutorial","objective"]){
        document.querySelector('[data-tour="builder-'+tab+'"] button').click();
        await sleep(800);
        const root=readRoot();if(!root)throw Error("Missing deck "+tab);
        const slides=[];
        for(let i=0;i<(tab==="tutorial"?6:3);i++){
          const section=root.querySelector("section.present");if(!section)throw Error("Missing slide "+tab+" "+i);
          const answer=section.querySelector(".qa.answer"),q=section.querySelector(".qa.question");
          const entry={title:section.querySelector("h1,h2")?.textContent,question:!!q,rendered:!!section.querySelector(".rendered-result"),
            hidden:answer?!answer.classList.contains("visible"):null,overflows:[]};
          const sr=section.getBoundingClientRect();
          for(const node of section.querySelectorAll("h1,h2,p,pre,.qa,.rendered-result,li,blockquote")){
            const r=node.getBoundingClientRect();
            if(r.bottom>sr.bottom+3||r.right>sr.right+3)entry.overflows.push(node.textContent.slice(0,40));
          }
          if(answer){root.querySelector(".navigate-right").click();await sleep(200);entry.revealed=answer.classList.contains("visible")}
          slides.push(entry);
          if(i<(tab==="tutorial"?5:2)){let count=0;while(root.querySelector("section.present")===section&&count++<10){root.querySelector(".navigate-right").click();await sleep(150)}}
        }
        out.push({tab,slides});
      }
      return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,decks:out};
    })()`);
    decks.push(result);
    const screenshot=await send("Page.captureScreenshot",{format:"png"});
    await writeFile(path.join(tmpdir(),`festival-rounded-cards-deck-${size.width}.png`),Buffer.from(screenshot.data,"base64"));
  }
  if(decks.some(x=>x.scrollWidth>x.width||x.decks.some(d=>d.slides.some(s=>!s.title||s.overflows.length||
      (s.question&&(!s.hidden||!s.revealed)))))||decks.some(x=>x.decks[0].slides.filter(s=>s.rendered).length!==3))
    throw Error(`Deck checks failed: ${JSON.stringify(decks)}`);
  await send("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await evaluate(`(async()=>{${sleep}await sleep(500);document.querySelector('[data-tour="builder-check"] button').click()})()`);
  const getScore=`(async()=>{${sleep}for(let i=0;i<150;i++){const e=document.querySelector('[aria-label^="Final score "]');if(e)return {total:e.getAttribute("aria-label"),text:document.querySelector('[aria-label="Results"]')?.innerText};await sleep(200)}throw Error("No design score: "+document.body.innerText.slice(-1000))})()`;
  const initial=await evaluate(getScore);
  await evaluate(`document.querySelector('[aria-label="Close results"]').click();document.querySelector('[aria-label^="CSS tab"]').click()`);
  await evaluate(`(async()=>{${sleep}for(let i=0;i<100;i++){const e=document.querySelector('[aria-label="Editor content"]'),lines=document.querySelector(".monaco-editor .view-lines");if(e&&lines?.textContent?.includes("border-radius")){e.focus();return}await sleep(100)}throw Error("CSS editor missing")})()`);
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:"a",code:"KeyA",modifiers:4,windowsVirtualKeyCode:65});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:"a",code:"KeyA",modifiers:4,windowsVirtualKeyCode:65});
  await send("Input.insertText",{text:await readFile(path.join(here,"solution.css"),"utf8")});
  await new Promise(resolve=>setTimeout(resolve,1200));
  await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
  const solution=await evaluate(getScore);
  if(initial.total.includes("100 percent")||!solution.total.includes("100 percent"))throw Error(`UI score failed: ${JSON.stringify({initial,solution})}`);
  await evaluate(`document.querySelector('[aria-label="Close results"]').click();document.querySelector('[data-tour="builder-preview"] > button:first-child').click()`);
  const focus=[];
  for(const width of [360,640]){
    await evaluate(`(async()=>{${sleep}
      await sleep(500);const b=[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==="${width} × 500");if(!b)throw Error("Missing viewport tab");b.click();await sleep(800);
      const f=document.querySelector('iframe[title="Your responsive design preview"]');if(!f?.contentDocument?.querySelector(".action"))throw Error("Preview missing");
      window.before=[...f.contentDocument.querySelectorAll("h1,.card,h2,p,button")].map(e=>{const r=e.getBoundingClientRect();return [e.textContent.trim(),r.x,r.y,r.width,r.height]});f.contentWindow.focus();
    })()`);
    const buttons=[];
    for(let i=0;i<2;i++){
      await tab();
      buttons.push(await evaluate(`(()=>{
        const f=document.querySelector('iframe[title="Your responsive design preview"]'),d=f.contentDocument,e=d.activeElement,s=f.contentWindow.getComputedStyle(e),r=e.getBoundingClientRect(),c=e.closest(".card")?.getBoundingClientRect();
        const after=[...d.querySelectorAll("h1,.card,h2,p,button")].map(e=>{const r=e.getBoundingClientRect();return [e.textContent.trim(),r.x,r.y,r.width,r.height]});
        return {tag:e.tagName,text:e.textContent.trim(),visible:e.matches(":focus-visible"),outline:s.outline,
          inside:!!c&&r.left-4>=c.left&&r.right+4<=c.right&&r.top-4>=c.top&&r.bottom+4<=c.bottom,
          unchanged:JSON.stringify(window.before)===JSON.stringify(after)};
      })()`));
      const clip=await evaluate(`(()=>{const r=document.querySelector('iframe[title="Your responsive design preview"]').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1}})()`);
      const screenshot=await send("Page.captureScreenshot",{format:"png",clip});
      await writeFile(path.join(tmpdir(),`festival-rounded-cards-ui-focus-${width}-${i+1}.png`),Buffer.from(screenshot.data,"base64"));
    }
    focus.push({width,buttons});
  }
  if(focus.some(x=>x.buttons.some((b,i)=>b.tag!=="BUTTON"||b.text!==["Join the walk","See the music"][i]||
      !b.visible||b.outline.includes("none")||!b.inside||!b.unchanged)))throw Error(`UI focus failed: ${JSON.stringify(focus)}`);
  if(exceptions.length||errors.length)throw Error(`UI errors: ${JSON.stringify({exceptions,errors})}`);
  console.log(JSON.stringify({source,decks,initial,solution,focus,exceptions,errors},null,2));
} finally {
  socket?.close();if(chrome.exitCode===null){chrome.kill();await new Promise(resolve=>chrome.once("exit",resolve));}
  await rm(profile,{recursive:true,force:true});
}

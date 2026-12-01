// Generate the reference and extend the renderer's changed-pixel mask over required text.
// Run from the repository root: node public/game/levels/03-03-builder-festival-style-notes/capture-reference.mjs
// Set CHROME_PATH when Chrome is not at the macOS default path.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../..");
const profile = await mkdtemp(path.join(tmpdir(), "festival-style-notes-"));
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
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  let nextId = 0;
  const pending = new Map();
  const browserErrors = [];
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id && pending.has(message.id)) {
      const request = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    } else if (message.method === "Runtime.exceptionThrown") {
      browserErrors.push(message.params.exceptionDetails.text);
    } else if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
      browserErrors.push(message.params.args.map((arg) => arg.value ?? arg.description).join(" "));
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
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
  const testSource = stripTypeScriptTypes((await readFile(path.join(here, "index.test.ts"), "utf8")).replace(/^import .*;\n/gm, ""));
  const expression = `(async () => {
    const {builderDocument, captureBuilderImage, createBuilderMask, compareBuilderImages} = await import("/builder-rendering");
    const {measureBudget,measureLearnerBudget,scoreLearnerBudget} = await import("/game-rules");
    const initial = {html:${JSON.stringify(html)},css:${JSON.stringify(initialCss)}};
    const solution = {html:${JSON.stringify(html)},css:${JSON.stringify(solutionCss)}};
    const viewport = {width:360,height:400};
    const starterImage = await captureBuilderImage(initial,viewport);
    const reference = await captureBuilderImage(solution,viewport);
    const repeated = await captureBuilderImage(solution,viewport);
    async function inspectContrast(source){
      const frame=document.createElement("iframe");
      frame.srcdoc=builderDocument(source,viewport);
      frame.style.cssText="width:360px;height:400px;border:0";
      document.body.appendChild(frame);
      await new Promise(resolve=>frame.onload=resolve);
      const doc=frame.contentDocument, view=frame.contentWindow, main=doc.querySelector("main.level");
      const rgb=value=>value.match(/[\\d.]+/g).slice(0,3).map(Number);
      const luminance=value=>{
        const [r,g,b]=rgb(value).map(channel=>channel/255<=.04045?channel/255/12.92:((channel/255+.055)/1.055)**2.4);
        return .2126*r+.7152*g+.0722*b;
      };
      const ratio=(foreground,background)=>{
        const [high,low]=[luminance(foreground),luminance(background)].sort((a,b)=>b-a);
        return (high+.05)/(low+.05);
      };
      const pageBackground=view.getComputedStyle(main).backgroundColor;
      const ratios=[];
      const walker=doc.createTreeWalker(main,NodeFilter.SHOW_TEXT);
      let node;
      while((node=walker.nextNode())){
        if(!node.textContent.trim())continue;
        const parent=node.parentElement;
        const card=parent.closest(".notice-card");
        const cardBackground=card&&view.getComputedStyle(card).backgroundColor;
        const background=cardBackground&&cardBackground!=="rgba(0, 0, 0, 0)"?cardBackground:pageBackground;
        ratios.push(ratio(view.getComputedStyle(parent).color,background));
      }
      const result={pageBackground,cardBackground:view.getComputedStyle(main.querySelector(".notice-card")).backgroundColor,
        minimum:Math.min(...ratios),textRatios:ratios.map(value=>Number(value.toFixed(2)))};
      frame.remove();
      return result;
    }
    const starterContrast=await inspectContrast(initial);
    const solutionContrast=await inspectContrast(solution);
    const changedMask = await createBuilderMask(starterImage,reference);
    // Include the solution text boxes as well as changed pixels. Keep these coordinates
    // tied to the captured solution, not to an attacker's altered layout.
    const frame=document.createElement("iframe");
    frame.srcdoc=builderDocument(solution,viewport);
    frame.style.cssText="width:360px;height:400px;border:0";
    document.body.appendChild(frame);
    await new Promise(resolve=>frame.onload=resolve);
    const doc=frame.contentDocument;
    const canvas=document.createElement("canvas");
    canvas.width=viewport.width; canvas.height=viewport.height;
    const context=canvas.getContext("2d");
    const image=new Image();
    image.src=changedMask;
    await image.decode();
    context.drawImage(image,0,0);
    context.fillStyle="white";
    for (const element of doc.querySelectorAll("main.level h1, main.level > p, .notice-card h2, .notice-card p, main.level footer p")) {
      const walker=doc.createTreeWalker(element,NodeFilter.SHOW_TEXT);
      let node;
      while ((node=walker.nextNode())) {
        if (!node.textContent.trim()) continue;
        const range=doc.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          context.fillRect(Math.floor(rect.left)-2,Math.floor(rect.top)-2,Math.ceil(rect.width)+4,Math.ceil(rect.height)+4);
        }
      }
    }
    frame.remove();
    const mask=canvas.toDataURL("image/png");
    async function runTests(source){
      const frame=document.createElement("iframe");
      frame.srcdoc=builderDocument(source,viewport);
      frame.style.cssText="width:"+viewport.width+"px;height:"+viewport.height+"px;border:0";
      document.body.appendChild(frame);
      await new Promise(resolve=>frame.onload=resolve);
      const results=[];
      const assert={equal(actual,expected){if(actual!==expected)throw new Error("Expected "+String(expected)+", got "+String(actual))}};
      const it=(name,fn)=>{try{fn();results.push({name,passed:true})}catch(error){results.push({name,passed:false,error:error.message})}};
      new Function("container","assert","it",${JSON.stringify(testSource)})(frame.contentDocument.body,assert,it);
      frame.remove();
      return results;
    }
    const lean = solution.css;
    const cases = [
      {name:"starter", css:initial.css},
      {name:"intended solution", css:solution.css},
      {name:"uncommented", css:solution.css.replace(/\\/\\*[\\s\\S]*?\\*\\//g, "")},
      {name:"close-only comment", css:solution.css.replace("/* One shared warm fill connects both festival notices visually. */", "")},
      {name:"empty trailing comment", css:solution.css.replace("/* One shared warm fill connects both festival notices visually. */", "")+"\\n/**/"},
      {name:"trailing unclosed comment", css:solution.css+"\\n/*"},
      {name:"hide title", css:solution.css+"\\n.notice-card:first-of-type h2 { display:none; }"},
      {name:"hide times", css:solution.css+"\\n.notice-card strong { display:none; }"},
      {name:"hide heading", css:solution.css+"\\n.level h1 { display:none; }"},
      {name:"hide intro, lean", css:lean+"\\n.level > p { visibility:hidden; }"},
      {name:"hide footer, lean", css:lean+"\\n.level > footer { opacity:0; }"},
      {name:"hide nested em, lean", css:lean+"\\n.level em { visibility:hidden; }"},
      {name:"hide nested span, lean", css:lean+"\\n.level footer span { visibility:hidden; }"},
      {name:"hide nested em and span, lean", css:lean+"\\n.level em, .level footer span { visibility:hidden; }"},
      {name:"invisible intro color, lean", css:lean+"\\n.level > p { color:#92bfd8; }"},
      {name:"changed intro text color, lean", css:lean+"\\n.level > p { color:#aaa; }"},
      {name:"clip intro, lean", css:lean+"\\n.level > p { max-height:5px; overflow:hidden; }"},
      {name:"transparent card text", css:solution.css+"\\n.notice-card h2, .notice-card p { color:transparent; }"},
      {name:"slightly wrong fill", css:solution.css.replace("#fff1d2", "#fff1d3")},
      {name:"shared selector", css:solution.css.replace(/\\.notice-card \\{\\n  background-color: #fff1d2;/, ".level > div {\\n  background-color: #fff1d2;")},
      {name:"budget 43", css:solution.css.replace("  padding: 16px;", "  padding: 16px;\\n  position: relative;")},
      {name:"budget 45", css:solution.css+"\\n.level { position:relative; }"},
    ];
    const results = [];
    for (const attack of cases) {
      const source = {html:${JSON.stringify(html)},css:attack.css};
      const image = await captureBuilderImage(source,viewport);
      const visual=await compareBuilderImages(reference,image,mask);
      const budget=measureBudget(source);
      const budgetScore=scoreLearnerBudget(measureLearnerBudget({initial,scoring:{cssBudget:42,htmlBudget:89},restrictions:{readonlyHtml:true,readonlyCss:false}},source));
      results.push({name:attack.name,visual,cssBudget:budget.css.spent,total:Math.round((visual*2+budgetScore)/3),tests:await runTests(source)});
    }
    return {
      starterScore: await compareBuilderImages(reference,starterImage,mask),
      solutionScore: await compareBuilderImages(reference,repeated,mask),
      starterContrast,
      solutionContrast,
      reproducible: reference === repeated,
      starterBudget: measureBudget(initial),
      solutionBudget: measureBudget(solution),
      starterTests: await runTests(initial),
      solutionTests: await runTests(solution),
      results,
      reference, mask
    };
  })()`;
  const evaluated = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (evaluated.exceptionDetails) throw new Error(evaluated.exceptionDetails.exception?.description ?? evaluated.exceptionDetails.text);
  const { reference, mask, ...report } = evaluated.result.value;
  if (!report.reproducible || report.solutionScore !== 100 || report.starterScore >= 100
    || report.starterScore > 90
    || report.starterContrast.pageBackground !== "rgb(146, 191, 216)"
    || report.solutionContrast.pageBackground !== "rgb(146, 191, 216)"
    || report.starterContrast.minimum < 4.5 || report.solutionContrast.minimum < 4.5
    || report.starterBudget.html.spent !== 89 || report.solutionBudget.html.spent !== 89
    || report.starterBudget.css.spent !== 39 || report.solutionBudget.css.spent !== 42
    || report.starterTests.length !== 2 || report.starterTests[0].passed || !report.starterTests[1].passed
    || report.solutionTests.length !== 2 || report.solutionTests.some((test) => !test.passed)
    || report.results.filter((item) => /^(hide|invisible|transparent|changed intro|clip)/.test(item.name))
      .some((attack) => attack.tests[1].passed)
    || report.results.find((item) => item.name === "slightly wrong fill").tests[0].passed
    || report.results.filter((item) => /^shared selector$/.test(item.name))
      .some((item) => item.total !== 100 || item.tests.some((test) => !test.passed))) {
    throw new Error(`Capture or budget verification failed: ${JSON.stringify(report)}`);
  }

  const references = path.join(here, "references");
  await mkdir(references, { recursive: true });
  await writeFile(path.join(references, "360x400-reference.png"), Buffer.from(reference.split(",")[1], "base64"));
  await writeFile(path.join(references, "360x400-mask.png"), Buffer.from(mask.split(",")[1], "base64"));
  console.log(JSON.stringify({ ...report, reference: "references/360x400-reference.png", mask: "references/360x400-mask.png" }, null, 2));

  if (process.argv.includes("--ui")) {
    const app = process.env.FESTIVAL_APP_URL ?? "http://localhost:3000";
    await send("Page.navigate", { url: `${app}/gem-runner/en-US/css-foundations/03-03-builder-festival-style-notes/` });
    await evaluate(`(async () => {
      for (let i=0;i<200;i++) {
        if (document.querySelector('[data-tour="builder-editor"] [aria-label="Editor content"]') &&
          document.querySelector('.presentationPreview')?.firstElementChild?.shadowRoot?.querySelector('.reveal')) return true;
        await new Promise(resolve=>setTimeout(resolve,200));
      }
      throw new Error("Builder or tutorial did not load: "+document.body.innerText.slice(0,600));
    })()`);
    const tutorial = await evaluate(`(async () => {
      const root=document.querySelector('.presentationPreview').firstElementChild.shadowRoot;
      const next=()=>root.querySelector('.navigate-right').click();
      const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
      await wait(500);
      for(let i=0;i<10&&!root.querySelector('section.present .qa.question');i++){next();await wait(500)}
      const question=!!root.querySelector('section.present .qa.question');
      const answer=root.querySelector('section.present .qa.answer');
      const hidden=!!answer&&!answer.classList.contains('visible');
      if(question){next();await wait(500)}
      const demo=root.querySelector('.comment-demo-card');
      const demoStyle=demo?getComputedStyle(demo):null;
      return {slides:root.querySelectorAll('.slides section').length,question,answerRevealed:!!answer&&answer.classList.contains('visible'),answerHiddenBefore: hidden,
        renderedDemo:demo?{text:demo.innerText,background:demoStyle.backgroundColor,border:demoStyle.borderTopStyle}:null,
        headings:[...root.querySelectorAll('.slides section')].map(section=>section.innerText.slice(0,90)),
        questions:root.querySelectorAll('.qa.question').length,active:root.querySelector('section.present')?.innerText.slice(0,180)};
    })()`);
    if (!tutorial.question || !tutorial.answerHiddenBefore || !tutorial.answerRevealed || tutorial.slides !== 7
      || tutorial.renderedDemo?.background !== "rgb(242, 236, 248)" || tutorial.renderedDemo?.border !== "solid") {
      throw new Error(`Tutorial deck or fragment check failed: ${JSON.stringify(tutorial)}`);
    }
    await evaluate(`document.querySelector('[data-tour="builder-objective"] button').click()`);
    const objective = await evaluate(`(async () => {
      await new Promise(resolve=>setTimeout(resolve,500));
      const root=document.querySelector('.presentationPreview').firstElementChild.shadowRoot;
      const first=root.querySelector('section.present')?.innerText??'';
      root.querySelector('.navigate-right').click();await new Promise(resolve=>setTimeout(resolve,250));
      return {first,next:root.querySelector('section.present')?.innerText??'',slides:root.querySelectorAll('.slides section').length};
    })()`);
    if (!objective.first.includes("Try it before the hints") || !objective.next.includes("Check your work") || objective.slides !== 6) {
      throw new Error(`Objective deck navigation failed: ${JSON.stringify(objective)}`);
    }
    await evaluate(`document.querySelector('[data-tour="builder-blueprints"] button').click()`);
    const referenceLoaded = await evaluate(`(async () => {
      for(let i=0;i<50;i++){
        const image=document.querySelector('img[alt*="Festival Style Notes"]');
        if(image?.complete&&image.naturalWidth===360&&image.naturalHeight===400)return true;
        await new Promise(resolve=>setTimeout(resolve,100));
      }
      return false;
    })()`);
    if (!referenceLoaded) throw new Error("The registered 360×400 reference did not load in the app.");
    await evaluate(`document.querySelector('[data-tour="builder-preview"] > button:first-child').click()`);
    const starter = await evaluate(`(async () => {
      for(let i=0;i<80;i++){
        const frame=[...document.querySelectorAll('iframe')].find(item=>item.contentDocument?.querySelector('main.level'));
        const main=frame?.contentDocument?.querySelector('main.level');
        if(main?.querySelectorAll('.notice-card').length===2){
          const view=frame.contentWindow;
          return {cards:main.querySelectorAll('.notice-card').length,
            backgrounds:[...main.querySelectorAll('.notice-card')].map(card=>view.getComputedStyle(card).backgroundColor),
            foregrounds:[...main.querySelectorAll('.notice-card')].map(card=>view.getComputedStyle(card).color),
            timeColors:[...main.querySelectorAll('.notice-card strong')].map(time=>view.getComputedStyle(time).color),
            text:main.innerText};
        }
        await new Promise(resolve=>setTimeout(resolve,100));
      }
      throw new Error("Starter live preview did not load.");
    })()`);
    if (starter.cards !== 2 || starter.backgrounds.some(color=>color!=="rgba(0, 0, 0, 0)")
      || starter.foregrounds.some(color=>color!=="rgb(53, 42, 59)")
      || starter.timeColors.length !== 2 || starter.timeColors.some(color=>color!=="rgb(86, 42, 34)")
      || !starter.text.includes("Make a colorful print to take home.")
      || !starter.text.includes("Hear local bands beneath the garden lights.")) {
      throw new Error(`Starter preview check failed: ${JSON.stringify(starter)}`);
    }
    const check = async () => {
      await evaluate(`document.querySelector('[data-tour="builder-check"] button').click()`);
      return evaluate(`(async () => {
        for(let i=0;i<120;i++){
          const dialog=document.querySelector('[role="dialog"][aria-labelledby="builder-result-title"]');
          if(dialog)return {score:dialog.querySelector('[aria-label^="Final score"]')?.getAttribute('aria-label'),title:dialog.querySelector('h2')?.innerText};
          await new Promise(resolve=>setTimeout(resolve,200));
        }
        throw new Error("Design comparison did not finish.");
      })()`);
    };
    const starterResult = await check();
    if (starterResult.title === "Blueprint mastered!" || starterResult.score?.startsWith("Final score 100 percent")) {
      throw new Error(`The unfinished starter unexpectedly reached mastery: ${JSON.stringify(starterResult)}`);
    }
    await evaluate(`document.querySelector('[aria-label="Close results"]').click();
      document.querySelector('[data-tour="builder-budgets"] button[aria-label^="CSS tab"]').click()`);
    await evaluate(`(async () => {
      for(let i=0;i<100;i++){
        const editor=document.querySelector('[data-tour="builder-editor"] [aria-label="Editor content"]');
        const code=document.querySelector('[data-tour="builder-editor"] .view-lines')?.textContent;
        const tab=document.querySelector('[data-tour="builder-budgets"] button[aria-label^="CSS tab"]');
        if(editor&&code?.includes('padding')&&tab?.getAttribute('aria-pressed')==='true'){editor.focus();return true}
        await new Promise(resolve=>setTimeout(resolve,100));
      }
      throw new Error("CSS editor did not become available.");
    })()`);
    const modifier = /Mac/.test(await evaluate("navigator.platform")) ? 4 : 2;
    await send("Input.dispatchKeyEvent", { type:"rawKeyDown",key:"a",code:"KeyA",windowsVirtualKeyCode:65,nativeVirtualKeyCode:65,modifiers:modifier });
    await send("Input.dispatchKeyEvent", { type:"keyUp",key:"a",code:"KeyA",windowsVirtualKeyCode:65,nativeVirtualKeyCode:65,modifiers:modifier });
    await send("Input.insertText", { text:solutionCss });
    const solutionPreview = await evaluate(`(async () => {
      for(let i=0;i<100;i++){
        const frame=[...document.querySelectorAll('iframe')].find(item=>item.contentDocument?.querySelector('main.level'));
        const main=frame?.contentDocument?.querySelector('main.level');
        const cards=main?.querySelectorAll('.notice-card');
        if(cards?.length===2&&frame.contentWindow.getComputedStyle(cards[0]).backgroundColor==='rgb(255, 241, 210)'){
          return {cards:cards.length,backgrounds:[...cards].map(card=>frame.contentWindow.getComputedStyle(card).backgroundColor),
            foregrounds:[...cards].map(card=>frame.contentWindow.getComputedStyle(card).color),
            timeColors:[...main.querySelectorAll('.notice-card strong')].map(time=>frame.contentWindow.getComputedStyle(time).color),
            text:main.innerText,cssTab:document.querySelector('[data-tour="builder-budgets"] button[aria-label^="CSS tab"]')?.getAttribute('aria-label')};
        }
        await new Promise(resolve=>setTimeout(resolve,100));
      }
      throw new Error("Solution preview did not update.");
    })()`);
    const solutionResult = await check();
    if (!solutionResult.score?.startsWith("Final score 100 percent")
      || solutionPreview.backgrounds.some(color=>color!=="rgb(255, 241, 210)")
      || solutionPreview.foregrounds.some(color=>color!=="rgb(53, 42, 59)")
      || solutionPreview.timeColors.length !== 2 || solutionPreview.timeColors.some(color=>color!=="rgb(86, 42, 34)")
      || !solutionPreview.text.includes("Make a colorful print to take home.")
      || !solutionPreview.text.includes("Hear local bands beneath the garden lights.")
      || solutionPreview.cssTab !== "CSS tab, budget 42 of 42") {
      throw new Error(`Solution result or budget check failed: ${JSON.stringify({solutionPreview,solutionResult})}`);
    }
    await evaluate(`document.querySelector('[aria-label="Close results"]').click()`);
    const lean = solutionCss;
    const liveAttacks = [
      {name:"hide intro, lean",css:lean+"\n.level > p { visibility:hidden; }"},
      {name:"hide footer, lean",css:lean+"\n.level > footer { opacity:0; }"},
      {name:"hide nested em, lean",css:lean+"\n.level em { visibility:hidden; }"},
      {name:"hide nested span, lean",css:lean+"\n.level footer span { visibility:hidden; }"},
      {name:"invisible intro color, lean",css:lean+"\n.level > p { color:#92bfd8; }"},
      {name:"slightly wrong fill",css:solutionCss.replace("#fff1d2","#fff1d3")},
    ];
    const liveAttackResults = [];
    for (const attack of liveAttacks) {
      await evaluate(`document.querySelector('[data-tour="builder-editor"] [aria-label="Editor content"]').focus()`);
      await send("Input.dispatchKeyEvent", { type:"rawKeyDown",key:"a",code:"KeyA",windowsVirtualKeyCode:65,nativeVirtualKeyCode:65,modifiers:modifier });
      await send("Input.dispatchKeyEvent", { type:"keyUp",key:"a",code:"KeyA",windowsVirtualKeyCode:65,nativeVirtualKeyCode:65,modifiers:modifier });
      await send("Input.insertText", { text:attack.css });
      // Check the editor and rendered frame before scoring; Monaco updates asynchronously.
      await evaluate(`(async () => {
        const expected=${JSON.stringify(attack.name)};
        for(let i=0;i<100;i++){
          const frame=[...document.querySelectorAll('iframe')].find(item=>item.contentDocument?.querySelector('main.level'));
          const main=frame?.contentDocument?.querySelector('main.level');
          const view=frame?.contentWindow;
          const target=expected.includes("footer")?main?.querySelector('footer'):
            expected.includes("nested em")?main?.querySelector('em'):
            expected.includes("nested span")?main?.querySelector('footer span'):main?.querySelector(':scope > p');
          const style=target&&view.getComputedStyle(target);
          const card=main?.querySelector('.notice-card');
          const actual=expected==="slightly wrong fill"?card&&view.getComputedStyle(card).backgroundColor==="rgb(255, 241, 211)":
            expected.includes("footer")?style?.opacity==="0":
            expected.includes("color")?style?.color==="rgb(146, 191, 216)":style?.visibility==="hidden";
          if(actual&&main.querySelectorAll('.notice-card').length===2)return true;
          await new Promise(resolve=>setTimeout(resolve,100));
        }
        throw new Error("Live attack preview did not update: "+expected);
      })()`);
      const result = await check();
      liveAttackResults.push({name:attack.name,score:result.score});
      await evaluate(`document.querySelector('[aria-label="Close results"]').click()`);
    }
    const responsive = [];
    for (const size of [{width:390,height:844},{width:768,height:1024},{width:1440,height:900}]) {
      await send("Emulation.setDeviceMetricsOverride",{...size,deviceScaleFactor:1,mobile:true});
      await new Promise(resolve=>setTimeout(resolve,300));
      const layout=await evaluate(`(() => {
        const frame=[...document.querySelectorAll('iframe')].find(item=>item.contentDocument?.querySelector('main.level'));
        const box=frame?.contentDocument?.querySelector('main.level')?.getBoundingClientRect();
        return {viewport:innerWidth,bodyWidth:document.body.scrollWidth,editor:!!document.querySelector('[data-tour="builder-editor"]'),
          preview:box?{width:box.width,height:box.height}:null};
      })()`);
      responsive.push(layout);
      if(!layout.editor||layout.bodyWidth>layout.viewport||layout.preview?.width!==360||layout.preview?.height!==400)
        throw new Error(`Responsive layout failed: ${JSON.stringify(layout)}`);
    }
    console.log("Live app browser report:",JSON.stringify({tutorial,objective,referenceLoaded,starter,starterResult,solutionPreview,solutionResult,liveAttackResults,responsive,browserErrors},null,2));
    if(browserErrors.length)throw new Error(`Browser console errors: ${browserErrors.join("; ")}`);
  }
  socket.close();
} finally {
  chrome.kill("SIGTERM");
  server.close();
  await new Promise((resolve) => chrome.once("exit", resolve));
  await rm(profile, { recursive: true, force: true });
}

// Capture the builder references and verify the starter, solution, budgets,
// and keyboard order using the app's own builder renderer.
// Run from the repository root:
// node public/game/levels/03-12-builder-festival-page-flow/capture-reference.mjs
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
const profile = await mkdtemp(path.join(tmpdir(), "festival-page-flow-"));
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
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    }
    return result.result.value;
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url: `http://127.0.0.1:${port}/` });
  await new Promise((resolve) => setTimeout(resolve, 400));

  const html = await readFile(path.join(here, "index.html"), "utf8");
  const starterCss = await readFile(path.join(here, "index.css"), "utf8");
  const solutionCss = await readFile(path.join(here, "solution.css"), "utf8");
  const testSource = stripTypeScriptTypes(
    (await readFile(path.join(here, "index.test.ts"), "utf8")).replace(/^import .*;\n/gm, ""),
  );
  const expression = `(async () => {
    const {builderDocument,captureBuilderImage,createBuilderMask,compareBuilderImages} = await import("/builder-rendering");
    const {findRestrictionViolations,measureBudget,measureLearnerBudget,scoreLearnerBudget} = await import("/game-rules");
    const initial = {html:${JSON.stringify(html)},css:${JSON.stringify(starterCss)}};
    const solution = {html:${JSON.stringify(html)},css:${JSON.stringify(solutionCss)}};
    const broadCss = solution.css.replace(/\\.notice-title,\\s*\\.notice-copy\\s*\\{\\s*display:\\s*block;\\s*\\}/,
      ".festival-notice * { display: block; }");
    if (broadCss === solution.css) throw new Error("Could not construct the broad-selector diagnostic.");
    const broadSelection = {html:${JSON.stringify(html)},css:broadCss};
    async function runTests(source, viewport) {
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
    const viewports=[{width:360,height:420},{width:800,height:420}];
    const reports=[];
    const referencesByViewport={};
    for (const viewport of viewports) {
      const starterImage=await captureBuilderImage(initial,viewport);
      const reference=await captureBuilderImage(solution,viewport);
      const repeated=await captureBuilderImage(solution,viewport);
      const mask=await createBuilderMask(starterImage,reference);
      const starterScore=await compareBuilderImages(reference,starterImage,mask);
      const solutionScore=await compareBuilderImages(reference,repeated,mask);
      const broadImage=await captureBuilderImage(broadSelection,viewport);
      const broadSelectionScore=await compareBuilderImages(reference,broadImage,mask);
      const broadBudget=scoreLearnerBudget(measureLearnerBudget(
        {initial,scoring:{htmlBudget:42,cssBudget:12},restrictions:{readonlyHtml:true,readonlyCss:false}},
        broadSelection,
      ));
      const broadTotal=Math.round((broadSelectionScore*2+broadBudget)/3);
      const starterTests=await runTests(initial,viewport);
      const solutionTests=await runTests(solution,viewport);
      const broadSelectionTests=await runTests(broadSelection,viewport);
      const costs={starter:measureBudget(initial),solution:measureBudget(solution)};
      reports.push({viewport,starterScore,solutionScore,reproducible:reference===repeated,
        broadSelection:{pixelScore:broadSelectionScore,budgetScore:broadBudget,finalScore:broadTotal,tests:broadSelectionTests},
        starterTests,solutionTests,costs});
      referencesByViewport[viewport.width]=reference;
    }
    const broadAverageVisual=reports.reduce((sum,item)=>sum+item.broadSelection.pixelScore,0)/reports.length;
    const broadOverallFinal=Math.round((broadAverageVisual*2+100)/3);
    const keyboardFrame=document.createElement("iframe");
    keyboardFrame.srcdoc=builderDocument(solution,{width:800,height:420});
    keyboardFrame.style.cssText="width:800px;height:420px;border:0";
    document.body.appendChild(keyboardFrame);
    await new Promise(resolve=>keyboardFrame.onload=resolve);
    window.__festivalFlowKeyboardFrame=keyboardFrame;
    keyboardFrame.contentWindow.focus();
    keyboardFrame.contentDocument.body.focus();
    const restrictions={forbiddenSelectors:[],forbiddenProperties:["position","float","display: none","display: contents","display: flex","display: inline-flex","display: grid","display: inline-grid","visibility","opacity: 0","color: transparent","font-size: 0"]};
    return {reports,referencesByViewport,broadAverageVisual,broadOverallFinal,
      restrictionViolations:{starter:findRestrictionViolations({restrictions},initial),solution:findRestrictionViolations({restrictions},solution)},
      usage:measureLearnerBudget({initial,scoring:{htmlBudget:42,cssBudget:12},restrictions:{readonlyHtml:true,readonlyCss:false}},solution)};
  })()`;
  const evaluated = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (evaluated.exceptionDetails) throw new Error(evaluated.exceptionDetails.exception?.description ?? evaluated.exceptionDetails.text);
  await send("Page.bringToFront");
  const dispatchTab = async () => {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    await new Promise((resolve) => setTimeout(resolve, 50));
    const result = await send("Runtime.evaluate", {
      expression: `(() => {const e=window.__festivalFlowKeyboardFrame.contentDocument.activeElement;const s=e&&getComputedStyle(e);return {name:e?.textContent?.trim(),focusVisible:e?.matches(":focus-visible"),outlineStyle:s?.outlineStyle,outlineWidth:s?.outlineWidth}})()`,
      returnByValue: true,
    });
    return result.result.value;
  };
  const firstTab = await dispatchTab();
  const secondTab = await dispatchTab();
  const { referencesByViewport, ...report } = evaluated.result.value;
  const checks = report.reports.every((item) =>
    item.reproducible &&
    item.solutionScore === 100 &&
    item.starterScore < 100 &&
    item.solutionTests.every((test) => test.passed) &&
    item.starterTests[0].passed &&
    !item.starterTests[1].passed,
  );
  if (!checks ||
    firstTab.name !== "View the festival schedule, performances, and workshop times" ||
    secondTab.name !== "Read accessibility details, venue routes, and visitor support" ||
    !firstTab.focusVisible ||
    !secondTab.focusVisible ||
    firstTab.outlineStyle === "none" ||
    secondTab.outlineStyle === "none" ||
    Number.parseFloat(firstTab.outlineWidth) <= 0 ||
    Number.parseFloat(secondTab.outlineWidth) <= 0 ||
    report.broadOverallFinal >= 100 ||
    report.reports.some((item) => item.broadSelection.finalScore >= 100 ||
      item.broadSelection.tests[3].passed) ||
    report.reports.some((item) => item.costs.starter.html.spent !== 42 ||
      item.costs.solution.html.spent !== 42 ||
      item.costs.starter.css.spent !== 12 ||
      item.costs.solution.css.spent !== 12) ||
    report.restrictionViolations.starter.length !== 0 ||
    report.restrictionViolations.solution.length !== 0 ||
    report.usage.html !== null ||
    report.usage.css.spent !== 12) {
    throw new Error(`Reference, acceptance, keyboard, or budget verification failed: ${JSON.stringify({
      ...report,
      keyboard: [firstTab, secondTab],
    })}`);
  }

  const references = path.join(here, "references");
  await mkdir(references, { recursive: true });
  await writeFile(path.join(references, "360x420-reference.png"), Buffer.from(referencesByViewport[360].split(",")[1], "base64"));
  await writeFile(path.join(references, "800x420-reference.png"), Buffer.from(referencesByViewport[800].split(",")[1], "base64"));
  console.log(JSON.stringify({
    ...report,
    keyboard: [firstTab, secondTab],
    references: ["references/360x420-reference.png", "references/800x420-reference.png"],
  }, null, 2));

  if (process.argv.includes("--ui")) {
    const app = process.env.GEM_RUNNER_APP_URL ?? "http://127.0.0.1:3000";
    await send("Page.navigate", {
      url: `${app}/gem-runner/en-US/css-foundations/03-12-builder-festival-page-flow/`,
    });
    const ready = await evaluate(`(async () => {
      for (let i=0;i<200;i++) {
        const preview=document.querySelector('[data-tour="builder-lesson"] .presentationPreview');
        const root=preview?.firstElementChild?.shadowRoot;
        if (document.body.innerText.includes("Festival Page Flow") &&
          document.querySelector('[data-tour="builder-editor"]') &&
          root?.querySelector(".reveal section.present")) return true;
        await new Promise(resolve=>setTimeout(resolve,200));
      }
      throw new Error("Active builder route did not finish loading: "+document.body.innerText.slice(0,800));
    })()`);
    const tutorial = await evaluate(`(async () => {
      const root=document.querySelector('[data-tour="builder-lesson"] .presentationPreview').firstElementChild.shadowRoot;
      const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
      const next=()=>root.querySelector(".navigate-right").click();
      const step=async()=>{next();await wait(220)};
      const revealAnswer=async section=>{
        const answer=section?.querySelector(".qa.answer");
        for(let i=0;i<12;i++){
          if(answer?.classList.contains("visible"))return true;
          await step();
        }
        return false;
      };
      const advanceSlide=async()=>{
        const previous=root.querySelector("section.present");
        for(let i=0;i<20;i++){
          await step();
          if(root.querySelector("section.present")!==previous)return true;
        }
        return false;
      };
      await wait(300);
      const slides=root.querySelectorAll(".slides > section");
      const firstSection=root.querySelector("section.present");
      const firstAnswer=firstSection?.querySelector(".qa.answer");
      const initiallyHidden=!!firstAnswer&&!firstAnswer.classList.contains("visible");
      const firstAnswerRevealed=await revealAnswer(firstSection);
      const reachedSecond=await advanceSlide();
      await wait(250);
      const secondQuestion=!!root.querySelector("section.present .qa.question");
      const secondSection=root.querySelector("section.present");
      const secondAnswer=secondSection?.querySelector(".qa.answer");
      const secondPreview=secondSection?.querySelector(".rendered-result");
      const secondAnswerRevealed=await revealAnswer(secondSection);
      const previewRect=secondPreview?.getBoundingClientRect();
      const secondPreviewVisible=!!previewRect&&previewRect.width>0&&previewRect.height>0;
      const reachedThird=await advanceSlide();
      await wait(250);
      const thirdSlide=root.querySelector("section.present")?.innerText??"";
      const thirdSection=root.querySelector("section.present");
      const thirdAnswerRevealed=await revealAnswer(thirdSection);
      const reachedFourth=await advanceSlide();
      await wait(250);
      const fourthSlide=root.querySelector("section.present")?.innerText??"";
      const fourthSection=root.querySelector("section.present");
      const fourthAnswerRevealed=await revealAnswer(fourthSection);
      return {slides:slides.length,questions:root.querySelectorAll(".qa.question").length,
        firstAnswerInitiallyHidden:initiallyHidden,firstAnswerRevealed,reachedSecond,
        secondQuestion,
        secondAnswerRevealed,secondPreviewFound:!!secondPreview,secondPreviewVisible,
        reachedThird,thirdSlideVisible:thirdSlide.includes("Give each item its own line"),
        thirdAnswerRevealed,reachedFourth,
        fourthSlideVisible:fourthSlide.includes("Apply the idea and preserve access"),fourthAnswerRevealed};
    })()`);
    if (!ready || tutorial.slides !== 4 || tutorial.questions !== 4 ||
      !tutorial.firstAnswerInitiallyHidden || !tutorial.firstAnswerRevealed ||
      !tutorial.reachedSecond || !tutorial.secondQuestion || !tutorial.secondAnswerRevealed ||
      !tutorial.secondPreviewFound || !tutorial.secondPreviewVisible ||
      !tutorial.reachedThird || !tutorial.thirdSlideVisible || !tutorial.thirdAnswerRevealed ||
      !tutorial.reachedFourth || !tutorial.fourthSlideVisible || !tutorial.fourthAnswerRevealed) {
      throw new Error(`In-app Tutorial navigation failed: ${JSON.stringify({ ready, tutorial })}`);
    }
    await evaluate(`document.querySelector('[data-tour="builder-objective"] button').click()`);
    const objective = await evaluate(`(async () => {
      const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
      for(let i=0;i<100;i++){
        const root=document.querySelector('[data-tour="builder-lesson"] .presentationPreview')?.firstElementChild?.shadowRoot;
        const section=root?.querySelector("section.present");
        if(section?.innerText.includes("A notice has a heading")) {
          return {slides:root.querySelectorAll(".slides > section").length,text:section.innerText};
        }
        await wait(100);
      }
      throw new Error("Objective deck did not render: "+document.body.innerText.slice(0,800));
    })()`);
    if (objective.slides !== 1 ||
      !objective.text.includes("A notice has a heading, descriptive text, and two links.") ||
      !objective.text.includes("all text and links remain visible and keyboard reachable")) {
      throw new Error(`In-app Objective content failed: ${JSON.stringify(objective)}`);
    }
    console.log(JSON.stringify({ activeRoute: "loaded", tutorial, objective: { slides: objective.slides, missionVisible: true } }, null, 2));
  }
} finally {
  socket?.close();
  if (chrome.exitCode === null) {
    chrome.kill();
    await new Promise((resolve) => chrome.once("exit", resolve));
  }
  server.close();
  await rm(profile, { recursive: true, force: true });
}

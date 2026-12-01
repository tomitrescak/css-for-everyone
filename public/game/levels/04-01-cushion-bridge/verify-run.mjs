import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const baseUrl = process.env.GEM_RUNNER_BASE_URL;
assert.ok(baseUrl, "Set GEM_RUNNER_BASE_URL to an isolated app server.");
const chromePath = process.env.CHROME_PATH
  ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const here = path.dirname(new URL(import.meta.url).pathname);
const levelId = "04-01-cushion-bridge";
const worldId = "boxes-and-decorations";
const authoredHtml = await readFile(path.join(here, "index.html"), "utf8");
const starterCss = await readFile(path.join(here, "index.css"), "utf8");
const solutionCss = await readFile(path.join(here, "solution.css"), "utf8");
const scenarios = [
  { name: "starter", css: starterCss, expected: "fail-before-gem" },
  { name: "padding-only", css: `${starterCss}\n.bridge { padding: 0 12px; }\n`, expected: "fail-after-gem" },
  { name: "margin-only", css: starterCss.replace("margin-left: 80px", "margin-left: 16px"), expected: "fail-before-gem" },
  { name: "outer-slot-margin-bypass", css: `${starterCss.replace("margin-left: 80px", "margin-left: 16px")}\n.left { margin-right: -24px; }\n`, expected: "fail-before-gem" },
  { name: "solution", css: solutionCss, expected: "win" },
  { name: "solution-embed", css: solutionCss, expected: "win", embed: true },
  { name: "grouped-alternative", css: `.worked, .bridge { padding: 0 12px; background-color: #6652a5; }\n#portal { margin-left: 0px; }\n`, expected: "win" },
  { name: "alternate-margin-24", css: `.worked, .bridge { padding: 0 12px; }\n#portal { margin-left: 24px; }\n`, expected: "win" },
  { name: "alternate-margin-32", css: `.worked, .bridge { padding: 0 12px; }\n#portal { margin-left: 32px; }\n`, expected: "win" },
  { name: "no-portal-rule", css: `.worked, .bridge { padding: 0 12px; }\n`, expected: "fail-after-gem" },
  { name: "deleted-starter-portal", css: `${starterCss.replace(/#portal\s*\{[^}]*\}/, "")}\n.bridge { padding: 0 12px; }\n`, expected: "fail-after-gem" },
  { name: "no-portal-margin", css: `.worked, .bridge { padding: 0 12px; }\n#portal { background-color: #6652a5; padding: 0 100px !important; }\n`, expected: "fail-after-gem" },
  { name: "bridge-rule-alone", css: `.bridge { padding: 0 12px; }\n`, expected: "fail-either-gem" },
  { name: "portal-rule-alone", css: `#portal { margin-left: 16px; }\n`, expected: "fail-either-gem" },
  { name: "negative-portal-only", css: `#portal { margin-left: -120px; }\n`, expected: "rejected-or-fell" },
  { name: "negative-portal-starter", css: starterCss.replace("margin-left: 80px", "margin-left: -120px"), expected: "rejected-or-fell" },
  { name: "negative-portal-important", css: `${starterCss.replace("margin-left: 80px", "margin-left: -120px !important")}\n`, expected: "rejected-or-fell" },
  { name: "reject-margin-initial", css: `.worked, .bridge { padding: 0 12px; }\n#portal { margin-left: initial; }\n`, expected: "rejected" },
  { name: "asymmetric-alternative", css: `.worked { padding: 0 12px; }\n.bridge { padding: 0 0 0 24px; }\n#portal { margin-left: 0px; }\n`, expected: "win" },
  { name: "calc-alternative", css: `.worked, .bridge { padding: 0 calc(6px + 6px); }\n#portal { margin-left: 0px; }\n`, expected: "win" },
  { name: "oversized-bridge", css: `${starterCss}\n.bridge { padding: 0 100px; }\n`, expected: "spike" },
  { name: "oversized-worked", css: `${starterCss}\n.worked { padding: 0 100px; }\n`, expected: "spike" },
  { name: "asymmetric-bridge", css: `${starterCss}\n.bridge { padding: 0 0 0 100px; }\n`, expected: "spike" },
  { name: "portal-padding-only", css: `.worked, .bridge { padding: 0 12px; background-color: #6652a5; }\n#portal { margin-left: 80px; padding: 0 100px !important; }\n`, expected: "fail-after-gem" },
  { name: "worked-negative-margin", css: `.worked, .bridge { padding: 0 12px; margin-left: -100px !important; background-color: #6652a5; }\n#portal { margin-left: 80px; }\n`, expected: "fail-after-gem" },
  { name: "vertical-bridge-padding", css: `${starterCss.replace("margin-left: 80px", "margin-left: 0px")}\n.bridge { padding: 20px 0 0; }\n`, expected: "stuck-before-gem" },
  { name: "vertical-worked-padding", css: `${starterCss.replace("margin-left: 80px", "margin-left: 0px")}\n.worked { padding: 20px 0; }\n`, expected: "stuck-worked" },
  { name: "reject-width", css: `${solutionCss}\n.bridge { width: 60px; }\n`, expected: "rejected" },
  { name: "reject-border", css: `${solutionCss}\n.bridge { border-width: 3px; }\n`, expected: "rejected" },
  { name: "reject-slot", css: `${solutionCss}\n.left { margin-left: -1px; }\n`, expected: "rejected" },
  { name: "reject-landing", css: `${solutionCss}\n#landing { margin-left: -1px; }\n`, expected: "rejected" },
  { name: "reject-portal-shift", css: `${solutionCss}\n#portal { position: relative; left: -1px; }\n`, expected: "rejected" },
  { name: "reject-escaped-property", css: `${solutionCss}\n.bridge { w\\69 dth: 60px; }\n`, expected: "rejected" },
  { name: "reject-escaped-width-shortcut", css: `${starterCss.replace("margin-left: 80px", "margin-left: 16px")}\n.bridge { w\\69 dth: 60px; }\n`, expected: "rejected" },
  { name: "reject-escaped-selector", css: `${solutionCss}\n.br\\69 dge { padding: 0 12px; }\n`, expected: "rejected" },
  { name: "reject-comma-selector", css: `${solutionCss}\n.bridge, .left { background-color: #6652a5; }\n`, expected: "rejected" },
  { name: "reject-at-rule", css: `${solutionCss}\n@media all { .bridge { padding: 0 12px; } }\n`, expected: "rejected" },
];
const requestedScenario = process.env.CUSHION_SCENARIO;
const scenariosToRun = requestedScenario
  ? scenarios.filter(scenario => scenario.name === requestedScenario)
  : scenarios;
if (requestedScenario && scenariosToRun.length !== 1) {
  throw new Error(`Unknown scenario ${requestedScenario}.`);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runScenario(scenario) {
  const profile = await mkdtemp(path.join(tmpdir(), `cushion-bridge-${scenario.name}-`));
  const chrome = spawn(chromePath, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ], { stdio: "ignore" });
  let socket;
  try {
    let debugPort = 0;
    for (let attempt = 0; attempt < 120; attempt += 1) {
      try {
        debugPort = Number((await readFile(path.join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]);
        break;
      } catch {
        await sleep(100);
      }
    }
    assert.ok(debugPort, "Chrome did not expose a DevTools port.");
    const target = await (await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, {
      method: "PUT",
    })).json();
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = reject;
    });

    let nextId = 0;
    const pending = new Map();
    const browserErrors = [];
    const failedResponses = [];
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++nextId;
      const timeout = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout: ${method}`));
      }, 15000);
      pending.set(id, { resolve, reject, timeout });
      socket.send(JSON.stringify({ id, method, params }));
    });

    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (message.method === "Network.responseReceived"
        && message.params.response.status >= 400) {
        failedResponses.push({
          status: message.params.response.status,
          url: message.params.response.url,
        });
      }
      if (message.method === "Runtime.exceptionThrown") {
        browserErrors.push(message.params.exceptionDetails.exception?.description
          ?? message.params.exceptionDetails.text);
      }
      if (message.method === "Log.entryAdded"
        && ["error", "warning"].includes(message.params.entry.level)) {
        browserErrors.push(`${message.params.entry.level}: ${message.params.entry.text}`);
      }
      if (message.id && pending.has(message.id)) {
        const request = pending.get(message.id);
        pending.delete(message.id);
        clearTimeout(request.timeout);
        if (message.error) request.reject(new Error(message.error.message));
        else request.resolve(message.result);
        return;
      }
      if (message.method !== "Fetch.requestPaused") return;
      const request = message.params.request;
      const requestId = message.params.requestId;
      const sendEventResponse = (method, params) => send(method, params).catch((error) => {
        console.error(`${scenario.name}: ${error.message}`);
      });
      if (request.url.includes(`/game/levels/${levelId}/index.css`)) {
        void sendEventResponse("Fetch.fulfillRequest", {
          requestId,
          responseCode: 200,
          responseHeaders: [{ name: "Content-Type", value: "text/css; charset=utf-8" }],
          body: Buffer.from(scenario.css).toString("base64"),
        });
      } else {
        void sendEventResponse("Fetch.continueRequest", { requestId });
      }
    };

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    await send("Network.enable");
    await send("Fetch.enable", {
      patterns: [
        { urlPattern: `*${levelId}/index.css*`, requestStage: "Request" },
      ],
    });
    await send("Page.navigate", { url: `${baseUrl}/` });
    await sleep(1600);
    await send("Runtime.evaluate", {
      expression: `localStorage.setItem("gem-runner-player-preferences-v1", ${JSON.stringify(JSON.stringify({
        name: "",
        showTutorials: false,
        gameSpeed: 1,
      }))})`,
    });
    const levelRoute = scenario.embed
      ? `/gem-runner/en-US/${worldId}/${levelId}/embed/?speed=1&delay=60000&version=solution&browserPrototype=${scenario.name}`
      : `/gem-runner/en-US/${worldId}/${levelId}?browserPrototype=${scenario.name}`;
    await send("Page.navigate", { url: `${baseUrl}${levelRoute}` });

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
    const deadline = Date.now() + 30000;
    let ready;
    while (Date.now() < deadline) {
      ready = await evaluate(`(() => {
        const frame = [...document.querySelectorAll("iframe")]
          .find(item => item.title === "The Cushion Bridge rendered level");
        const status = document.querySelector('[role="status"]')?.innerText ?? "";
        const player = document.querySelector('[aria-label^="Runner"]');
        return { ready: !!frame && ["#start", "#bridge", "#landing", "#portal"]
            .every(selector => !!frame.contentDocument?.querySelector(selector))
            && (status.length > 0 || (!!player && window.location.pathname.includes("/embed/"))),
          status, title: document.title, error: document.body?.innerText.includes("Unable to start Gem Runner") ?? false };
      })()`);
      if (ready.ready || ready.error) break;
      await sleep(250);
    }
    assert.equal(ready?.error, false, `${scenario.name}: app reported a level-loading error.`);
    assert.equal(ready?.ready, true, `${scenario.name}: actual level iframe did not finish loading.`);
    // Let the iframe's initial source synchronization settle before measuring.
    await sleep(600);
    if (!scenario.embed) assert.match(ready.status, /Ready/i, `${scenario.name}: expected a ready runner.`);
    const buttons = scenario.embed ? [] : await evaluate(`Array.from(document.querySelectorAll("button")).map(item => ({
      text: item.innerText.trim(), disabled: item.disabled, aria: item.getAttribute("aria-label"),
      cls: item.className.toString(),
    }))`);
    const budgetTabs = scenario.embed ? [] : buttons
      .filter(item => item.aria?.startsWith("HTML tab") || item.aria?.startsWith("CSS tab"))
      .map(item => ({ label: item.aria, text: item.text }));
    if (scenario.name === "starter") {
      assert.ok(budgetTabs.some(item => item.label.includes("read-only")), "HTML should be read-only.");
      assert.ok(budgetTabs.some(item => item.label.includes("budget 11 of 16")), "Starter CSS should measure 11/16.");
    }
    if (scenario.name === "solution") {
      assert.ok(budgetTabs.some(item => item.label.includes("budget 14 of 16")), "Solution CSS should measure 14/16.");
    }
    const htmlSourceMeasure = scenario.embed ? null : await evaluate(`(() => {
      const parsed = new DOMParser().parseFromString(${JSON.stringify(authoredHtml)}, "text/html");
      const html = parsed.querySelector("main.level").outerHTML;
      const sourceDocument = new DOMParser().parseFromString(html, "text/html");
      const elements = [...sourceDocument.body.querySelectorAll("*")];
      const attributes = elements.reduce((sum, element) => sum + element.attributes.length, 0);
      const ids = elements.map(element => element.id).filter(Boolean);
      return {
        elements: elements.length,
        attributes,
        spent: elements.length * 5 + attributes,
        mainCount: sourceDocument.querySelectorAll("main.level").length,
        uniqueIds: new Set(ids).size,
        idCount: ids.length,
      };
    })()`);
    if (!scenario.embed) {
      assert.deepEqual(htmlSourceMeasure, {
        elements: 12,
        attributes: 34,
        spent: 94,
        mainCount: 1,
        uniqueIds: 4,
        idCount: 4,
      },
        "Count the exact main.level source in the browser.");
    }
    let deckProbe;
    if (scenario.name === "starter") {
      await evaluate(`(() => {
        const button = [...document.querySelectorAll("button")].find(item => item.innerText.trim() === "Tutorial");
        if (!button) throw new Error("Tutorial tab is unavailable.");
        button.click();
      })()`);
      await sleep(3000);
      deckProbe = await evaluate(`(() => {
        const wrapper = document.querySelector(".presentationPreview");
        const host = wrapper?.firstElementChild;
        const root = host?.shadowRoot;
        return {
          wrapper: !!wrapper,
          host: !!host,
          root: !!root,
          reveal: !!root?.querySelector(".reveal"),
          sections: root?.querySelectorAll(".slides > section").length ?? 0,
          qa: root?.querySelectorAll(".qa.question").length ?? 0,
          answers: [...(root?.querySelectorAll(".qa.answer.fragment") ?? [])].map(item => ({
            text: item.textContent?.trim(),
            visible: item.classList.contains("visible"),
            classes: item.className,
          })),
          currentSlide: [...(root?.querySelectorAll(".slides > section") ?? [])]
            .findIndex(item => item.classList.contains("present")),
          slidesLayout: [...(root?.querySelectorAll(".slides > section") ?? [])].map(section => {
            const rect = section.getBoundingClientRect();
            return {
              className: section.className,
              title: section.querySelector("h1, h2, h3")?.textContent?.trim() ?? "",
              rectHeight: rect.height,
              clientHeight: section.clientHeight,
              scrollHeight: section.scrollHeight,
              overflows: section.scrollHeight > section.clientHeight + 1,
            };
          }),
          previewCount: root?.querySelectorAll(".rendered-result").length ?? 0,
          controls: [...(root?.querySelectorAll("button") ?? [])].map(item => item.className),
        };
      })()`);
      assert.equal(deckProbe.sections, 7, "Tutorial should render seven horizontal slides.");
      assert.equal(deckProbe.qa, 3, "Tutorial should render all three question blocks.");
      assert.equal(deckProbe.answers[0].visible, false, "First answer must initially be hidden.");
      assert.equal(deckProbe.currentSlide, 0, "Tutorial should open on its first slide.");
      assert.equal(deckProbe.previewCount, 1, "The box preview should render.");
      assert.ok(deckProbe.slidesLayout[0].clientHeight > 0, "Active tutorial slide should have a rendered height.");
      assert.equal(deckProbe.slidesLayout.every(slide => !slide.overflows), true,
        `Tutorial slides should fit: ${JSON.stringify(deckProbe.slidesLayout)}`);
      await evaluate(`document.querySelector(".presentationPreview")?.firstElementChild
        ?.shadowRoot?.querySelector(".navigate-right")?.click()`);
      await sleep(350);
      const answerAfterStep = await evaluate(`document.querySelector(".presentationPreview")
        ?.firstElementChild?.shadowRoot?.querySelector(".qa.answer.fragment")
        ?.classList.contains("visible") ?? false`);
      assert.equal(answerAfterStep, true, "Next step should reveal the first answer fragment.");
      const advanceTutorial = async () => evaluate(`document.querySelector(".presentationPreview")
        ?.firstElementChild?.shadowRoot?.querySelector(".navigate-right")?.click()`);
      await advanceTutorial();
      await sleep(350);
      const nextSlideIndex = await evaluate(`(root => [...root.querySelectorAll(".slides > section")]
        .findIndex(item => item.classList.contains("present")))
        (document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot)`);
      assert.equal(nextSlideIndex, 1, "Next navigation should advance from answer to the next slide.");
      const measureActiveSlide = async () => evaluate(`(() => {
        const root = document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot;
        const section = [...(root?.querySelectorAll(".slides > section") ?? [])]
          .find(item => item.classList.contains("present"));
        return {
          title: section?.querySelector("h1, h2, h3")?.textContent?.trim() ?? "",
          clientHeight: section?.clientHeight ?? 0,
          scrollHeight: section?.scrollHeight ?? 0,
        };
      })()`);
      let activeSlideLayout = await measureActiveSlide();
      assert.ok(activeSlideLayout.clientHeight > 0
        && activeSlideLayout.scrollHeight <= activeSlideLayout.clientHeight + 1,
      `Slide 2 should fit: ${JSON.stringify(activeSlideLayout)}`);
      for (const slideIndex of [2, 3, 4, 5, 6]) {
        await advanceTutorial();
        await sleep(350);
        const slideState = await evaluate(`(() => {
          const root = document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot;
          const sections = [...(root?.querySelectorAll(".slides > section") ?? [])];
          const section = sections.find(item => item.classList.contains("present"));
          const answer = section?.querySelector(".qa.answer.fragment");
          return {
            index: sections.indexOf(section),
            hasAnswer: !!answer,
            answerVisible: answer?.classList.contains("visible") ?? null,
          };
        })()`);
        assert.equal(slideState.index, slideIndex, `Tutorial should reach slide ${slideIndex + 1} in order.`);
        activeSlideLayout = await measureActiveSlide();
        assert.ok(activeSlideLayout.clientHeight > 0
          && activeSlideLayout.scrollHeight <= activeSlideLayout.clientHeight + 1,
        `Slide ${slideIndex + 1} should fit: ${JSON.stringify(activeSlideLayout)}`);
        if (slideIndex === 6) {
          let loaded = false;
          for (let attempt = 0; attempt < 40 && !loaded; attempt += 1) {
            loaded = await evaluate(`(() => {
              const root = document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot;
              const frame = root?.querySelector('iframe[title="Observe the initial route"]');
              return !!frame?.contentDocument?.querySelector("iframe")?.contentDocument?.querySelector("#bridge");
            })()`);
            if (!loaded) await sleep(250);
          }
          assert.equal(loaded, true, "Tutorial live initial preview should load.");
        }
        if (slideState.hasAnswer) {
          assert.equal(slideState.answerVisible, false, `Slide ${slideIndex + 1} answer should start hidden.`);
          await advanceTutorial();
          await sleep(350);
          const visible = await evaluate(`(() => {
            const root = document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot;
            const section = [...(root?.querySelectorAll(".slides > section") ?? [])]
              .find(item => item.classList.contains("present"));
            return section?.querySelector(".qa.answer.fragment")?.classList.contains("visible") ?? false;
          })()`);
          assert.equal(visible, true, `Slide ${slideIndex + 1} answer should reveal on the next step.`);
        }
      }
      await evaluate(`(() => {
        const button = [...document.querySelectorAll("button")]
          .find(item => item.innerText.trim() === "Objective");
        if (!button) throw new Error("Objective tab is unavailable.");
        button.click();
      })()`);
      await sleep(1400);
      const objectiveProbe = await evaluate(`(() => {
        const host = document.querySelector(".presentationPreview")?.firstElementChild;
        const root = host?.shadowRoot;
        const markdown = root?.textContent ?? host?.textContent ?? "";
        const frames = [...(root?.querySelectorAll("iframe") ?? [])];
        return {
          text: markdown.slice(0, 250),
          hostName: host?.tagName,
          hasRoot: !!root,
          sections: root?.querySelectorAll(".slides > section").length ?? 0,
          slidesLayout: [...(root?.querySelectorAll(".slides > section") ?? [])].map(section => {
            const rect = section.getBoundingClientRect();
            return {
              className: section.className,
              title: section.querySelector("h1, h2, h3")?.textContent?.trim() ?? "",
              rectHeight: rect.height,
              clientHeight: section.clientHeight,
              scrollHeight: section.scrollHeight,
              overflows: section.scrollHeight > section.clientHeight + 1,
            };
          }),
          buttonSelection: [...document.querySelectorAll("button")].map(item => ({
            text: item.innerText.trim(), selected: item.getAttribute("aria-pressed"),
            cls: item.className.toString(),
          })).filter(item => item.text === "Objective" || item.text === "Tutorial"),
          missionVisible: markdown.includes("on the starter"),
          embeds: frames.map(item => ({
            title: item.title,
            src: item.getAttribute("src"),
            loaded: !!item.contentDocument?.querySelector("#bridge"),
            loading: item.getAttribute("loading"),
            url: item.contentDocument?.URL,
            state: item.contentDocument?.readyState,
            bodyText: item.contentDocument?.body?.innerText?.slice(0, 100),
          })),
        };
      })()`);
      assert.equal(objectiveProbe.sections, 9, "Objective should render nine readable slides.");
      assert.equal(objectiveProbe.slidesLayout.every(slide => !slide.overflows), true,
        `Objective slides should fit: ${JSON.stringify(objectiveProbe.slidesLayout)}`);
      assert.equal(objectiveProbe.missionVisible, true, "Objective deck should render the mission.");
      assert.equal(objectiveProbe.embeds.length, 2, "Objective should contain initial and solution previews.");
      const navigateDeck = async () => evaluate(`document.querySelector(".presentationPreview")
        ?.firstElementChild?.shadowRoot?.querySelector(".navigate-right")?.click()`);
      const objectiveFrameLoads = [];
      const objectiveActiveLayouts = [];
      for (let slideIndex = 0; slideIndex < objectiveProbe.sections; slideIndex += 1) {
        const layout = await measureActiveSlide();
        objectiveActiveLayouts.push(layout);
        assert.ok(layout.clientHeight > 0 && layout.scrollHeight <= layout.clientHeight + 1,
          `Objective slide ${slideIndex + 1} should fit: ${JSON.stringify(layout)}`);
        if (slideIndex < objectiveProbe.sections - 1) {
          await navigateDeck();
          await sleep(350);
        }
      }
      // Return to the first slide before checking each lazily loaded preview.
      for (let slideIndex = objectiveProbe.sections - 1; slideIndex > 0; slideIndex -= 1) {
        await evaluate(`document.querySelector(".presentationPreview")?.firstElementChild
          ?.shadowRoot?.querySelector(".navigate-left")?.click()`);
        await sleep(350);
      }
      for (const [slideIndex, title] of [
        [7, "Initial Cushion Bridge route"],
        [8, "Solution Cushion Bridge route"],
      ]) {
        while (await evaluate(`(root => [...root.querySelectorAll(".slides > section")]
          .findIndex(item => item.classList.contains("present")))
          (document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot)`) < slideIndex) {
          await navigateDeck();
          await sleep(350);
        }
        activeSlideLayout = await measureActiveSlide();
        assert.ok(activeSlideLayout.clientHeight > 0
          && activeSlideLayout.scrollHeight <= activeSlideLayout.clientHeight + 1,
        `${title} slide should fit: ${JSON.stringify(activeSlideLayout)}`);
        let frameState;
        const frameDeadline = Date.now() + 10000;
        while (Date.now() < frameDeadline) {
          frameState = await evaluate(`(() => {
            const root = document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot;
            const frame = [...(root?.querySelectorAll("iframe") ?? [])].find(item => item.title === ${JSON.stringify(title)});
            const child = frame?.contentDocument?.querySelector("iframe");
            return {
              title: frame?.title,
              url: frame?.contentDocument?.URL,
              readyState: frame?.contentDocument?.readyState,
              bodyText: frame?.contentDocument?.body?.innerText?.slice(0, 100),
              loaded: !!frame?.contentDocument?.querySelector("#bridge")
                || !!child?.contentDocument?.querySelector("#bridge"),
            };
          })()`);
          if (frameState.loaded) break;
          await sleep(300);
        }
        assert.equal(frameState?.loaded, true, `${title} iframe must load its runner route: ${JSON.stringify(frameState)}`);
        objectiveFrameLoads.push(frameState);
      }
      const responsive = [];
      for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }]) {
        await send("Emulation.setDeviceMetricsOverride", {
          width: viewport.width,
          height: viewport.height,
          deviceScaleFactor: 1,
          mobile: viewport.width < 500,
        });
        await sleep(400);
        responsive.push(await evaluate(`({
          viewport: { width: innerWidth, height: innerHeight },
          documentWidth: document.documentElement.scrollWidth,
          bodyWidth: document.body.scrollWidth,
          pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          activeSlide: (() => {
            const root = document.querySelector(".presentationPreview")?.firstElementChild?.shadowRoot;
            const slide = root?.querySelector(".slides > section.present");
            return { clientHeight: slide?.clientHeight ?? 0, scrollHeight: slide?.scrollHeight ?? 0 };
          })(),
          tabLabels: [...document.querySelectorAll("button")].map(item => item.innerText.trim())
            .filter(text => ["Objective", "Tutorial"].includes(text)),
        })`));
      }
      assert.equal(responsive.every(item => !item.pageOverflow), true, "Phone and tablet pages must fit their viewports.");
      assert.equal(responsive.every(item => item.activeSlide.clientHeight > 0
        && item.activeSlide.scrollHeight <= item.activeSlide.clientHeight + 1), true,
      `The active preview slide must fit on phone and tablet: ${JSON.stringify(responsive)}`);
      console.log("Tutorial deck probe:", JSON.stringify(deckProbe));
      console.log("Objective deck probe:", JSON.stringify({
        sections: objectiveProbe.sections,
        slidesLayout: objectiveProbe.slidesLayout,
        activeLayouts: objectiveActiveLayouts,
        missionVisible: objectiveProbe.missionVisible,
        previews: objectiveFrameLoads.length,
      }));
      console.log("Objective preview loads:", JSON.stringify(objectiveFrameLoads));
      console.log("Phone/tablet probe:", JSON.stringify(responsive));
    }

    const geometry = await evaluate(`(() => {
      const frame = [...document.querySelectorAll("iframe")]
        .find(item => item.title === "The Cushion Bridge rendered level");
      const doc = frame.contentDocument;
      const rect = selector => {
        const element = doc.querySelector(selector);
        if (!element) return null;
        const box = element.getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top, bottom: box.bottom,
          width: box.width, height: box.height };
      };
      return {
        start: rect("#start"),
        workedSlot: rect(".worked")?.left === undefined ? null : rect(".worked").left,
        worked: rect(".worked"),
        bridge: rect("#bridge"),
        landing: rect("#landing"),
        portal: rect("#portal"),
        bridgePadding: doc.defaultView.getComputedStyle(doc.querySelector("#bridge")).padding,
        portalMargin: doc.defaultView.getComputedStyle(doc.querySelector("#portal")).marginLeft,
        portalPadding: doc.defaultView.getComputedStyle(doc.querySelector("#portal")).padding,
        bridgeClasses: doc.querySelector("#bridge").className,
        landingClasses: doc.querySelector("#landing").className,
        completionChecks: (() => {
          const bridge = doc.querySelector("#bridge"), portal = doc.querySelector("#portal");
          const landing = doc.querySelector("#landing"), view = doc.defaultView;
          const style = view.getComputedStyle(bridge), portalStyle = view.getComputedStyle(portal);
          return {
            solid: style.borderTopStyle === "solid",
            padding: parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) > 0,
            width: bridge.getBoundingClientRect().width > 36,
            margin: parseFloat(portalStyle.marginLeft) < 80,
            gap: portal.getBoundingClientRect().left - landing.getBoundingClientRect().right < 80,
          };
        })(),
      };
    })()`);
    if (scenario.name === "starter") {
      assert.equal(Object.values(geometry.completionChecks).every(Boolean), false,
        "The hosted completion check's equivalent browser conditions must fail for the starter.");
    }
    if (scenario.name === "solution") {
      assert.equal(Object.values(geometry.completionChecks).every(Boolean), true,
        "The hosted completion check's equivalent browser conditions must pass for the solution.");
    }
    const bridgeToLandingGap = geometry.landing.left - geometry.bridge.right;
    const landingToPortalGap = geometry.portal.left - geometry.landing.right;

    if (!scenario.embed) {
      await evaluate(`(() => {
        const button = [...document.querySelectorAll("button")]
          .find(item => /^▶\\s*Play(?:\\s|$)/.test(item.innerText.trim()));
        if (!button || button.disabled) throw new Error("Playable Run button is unavailable.");
        button.click();
        return true;
      })()`);
    }

    const runDeadline = Date.now() + 9000;
    let report;
    const trace = [];
    while (Date.now() < runDeadline) {
      report = await evaluate(`(() => {
        const status = document.querySelector('[role="status"]')?.innerText ?? "";
        const frame = [...document.querySelectorAll("iframe")]
          .find(item => item.title === "The Cushion Bridge rendered level");
        const doc = frame?.contentDocument;
        const art = doc?.querySelector("#landing > .tile-art");
        const player = document.querySelector('[aria-label^="Runner"]');
        const playerPosition = player?.style.transform.match(/translate3d\\(([-\\d.]+)px,\\s*([-\\d.]+)px/) ?? [];
        const portal = doc?.querySelector("#portal")?.getBoundingClientRect();
        const playerCenter = Number(playerPosition[1]) + 20;
        return {
          status,
          gemCollected: art?.dataset.runnerCollected === "true",
          gemsHud: [...document.querySelectorAll("body *")]
            .map(item => item.childElementCount === 0 ? item.textContent?.trim() : "")
            .find(text => text?.includes("gems")) ?? "",
          playerMotion: player?.dataset.motion ?? "",
          playerTransform: player?.style.transform ?? "",
          playerX: Number(playerPosition[1]),
          playerY: Number(playerPosition[2]),
          atPortal: !!portal && playerCenter > (portal.left + portal.right) / 2 - 15
            && playerCenter < (portal.left + portal.right) / 2 + 15,
          hidden: document.hidden,
        };
      })()`);
      if (!trace.length || trace.at(-1).status !== report.status
        || trace.at(-1).playerTransform !== report.playerTransform
        || trace.at(-1).runButton !== report.runButton) {
        trace.push(report);
      }
      if (scenario.expected === "win" && (scenario.embed
        ? report.gemCollected && report.atPortal && report.playerMotion === "idle"
        : report.status.includes("Portal reached. Level complete!"))) break;
      if (scenario.expected === "rejected" && report.status.includes("This solution is not accepted.")) break;
      if (scenario.expected === "rejected-or-fell"
        && /This solution is not accepted\.|fell without a solid border/.test(report.status)) break;
      if (scenario.expected === "spike" && /Damage from|Hit a spike/i.test(report.status)) break;
      if (scenario.expected.startsWith("fail") && report.status.includes("fell without a solid border")) break;
      await sleep(250);
    }
    assert.ok(report, `${scenario.name}: no run result was observed.`);
    if (scenario.expected.startsWith("fail")) {
      assert.match(report.status, /fell without a solid border/, `${scenario.name}: expected the autonomous runner to fall: ${JSON.stringify({ buttons, report, trace, geometry, bridgeToLandingGap, landingToPortalGap })}`);
      if (scenario.expected !== "fail-either-gem") {
        assert.equal(report.gemCollected, scenario.expected === "fail-after-gem", `${scenario.name}: gem collection did not match the intended failure point.`);
      }
    } else if (scenario.expected === "rejected") {
      assert.match(report.status, /This solution is not accepted\./, "Disallowed CSS must be rejected on completion.");
      assert.equal(report.atPortal, true, "This test case should prove the shortcut route physically completes.");
    } else if (scenario.expected === "rejected-or-fell") {
      assert.match(report.status, /margin-left: -120px(?: !important)? is not in this level's allowed/,
        "The invalid negative margin must be flagged even if the runner falls first.");
      assert.match(report.status, /This solution is not accepted\.|fell without a solid border/,
        "The negative margin shortcut must never earn an accepted completion.");
    } else if (scenario.expected === "spike") {
      assert.match(report.status, /Damage from|Hit a spike/i, "Oversized padding should hit the spike guard.");
      assert.equal(report.gemCollected, false, "The guard should stop the runner before the gem.");
    } else if (scenario.expected === "stuck-before-gem") {
      assert.equal(report.gemCollected, false, "Vertical-only padding should not reach the gem.");
      assert.match(report.status, /Contact: #bridge/, "Vertical-only padding should be blocked at the bridge.");
      assert.ok(trace.at(-1).playerX < geometry.bridge.left, "The runner should remain before the raised bridge.");
    } else if (scenario.expected === "stuck-worked") {
      assert.equal(report.gemCollected, false, "Vertical padding on the worked platform should not reach the gem.");
      assert.match(report.status, /Contact: div\.tile\.ground\.worked/, "The runner should be blocked at the worked platform.");
      assert.ok(trace.at(-1).playerX < geometry.worked.left, "The runner should remain before the worked platform.");
    } else if (scenario.embed) {
      assert.equal(report.gemCollected, true, "Solution embed must collect the landing gem.");
      assert.equal(report.atPortal, true, "Solution embed must stop at the portal.");
      assert.equal(report.playerMotion, "idle", "Solution embed must finish its autonomous run.");
    } else {
      assert.match(report.status, /Portal reached\. Level complete!/, "Combined solution must reach the portal.");
      assert.equal(report.gemCollected, true, "Combined solution must collect the landing gem.");
      assert.match(report.gemsHud, /1 gems/, "HUD must show the required gem collected.");
      await sleep(3500);
      const score = await evaluate(`document.body.innerText`);
      assert.match(score, /FINAL SCORE\s+100%/, "The final count-up must finish at 100%.");
    }

    return {
      scenario: scenario.name,
      expected: scenario.expected,
      result: report.status,
      gemCollected: report.gemCollected,
      gemsHud: report.gemsHud,
      geometry,
      bridgeToLandingGap,
      landingToPortalGap,
      htmlSourceMeasure,
      budgetTabs,
      playerMotion: report.playerMotion,
      atPortal: report.atPortal,
      playerTransform: report.playerTransform,
      sourceMode: scenario.embed ? "solution file via embed version=solution" : "player initial source with scenario CSS",
      browserErrors,
      failedResponses,
    };
  } finally {
    socket?.close();
    if (chrome.exitCode === null) {
      chrome.kill();
      await new Promise((resolve) => chrome.once("exit", resolve));
    }
    await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

const reports = [];
for (const scenario of scenariosToRun) {
  console.log(`Running ${scenario.name}...`);
  reports.push(await runScenario(scenario));
}

if (!requestedScenario) {
  assert.equal(reports[0].bridgeToLandingGap, 90);
  assert.equal(reports[1].bridgeToLandingGap, 66);
  assert.equal(reports[2].bridgeToLandingGap, 90);
  assert.equal(reports[3].bridgeToLandingGap, 90);
  assert.equal(reports[0].landingToPortalGap, 104);
  assert.equal(reports[1].landingToPortalGap, 104);
  assert.equal(reports[2].landingToPortalGap, 40);
  assert.equal(reports[3].landingToPortalGap, 40);
}
console.log(JSON.stringify({
  note: "The registered campaign index was loaded unchanged; scenario CSS was intercepted in the isolated browser.",
  reports,
}, null, 2));

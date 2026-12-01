import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { parse } from "yaml";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("./") && !/\.\w+$/.test(specifier)) specifier += ".ts";
    return nextResolve(specifier, context);
  },
});

test("campaign index types match their level definitions", async () => {
  const index = JSON.parse(await readFile("public/game/levels/levels.en-US.json", "utf8"));
  for (const world of index.worlds) {
    for (const level of world.levels) {
      const root = world.id === "examples" ? "public/game/examples" : "public/game/levels";
      const definition = parse(await readFile(path.join(root, level.id, "level.yaml"), "utf8"));
      assert.equal(level.kind ?? "runner", definition.kind ?? "runner", level.id);
    }
  }
});

test("selector worlds preserve level order and generate routes for moved levels", async () => {
  const index = JSON.parse(await readFile("public/game/levels/levels.en-US.json", "utf8"));
  const [basic, advanced] = index.worlds;
  assert.equal(basic.name, "Basic Selectors");
  assert.equal(advanced.name, "Advanced Selectors");
  assert.deepEqual(basic.levels.map((level) => level.id), [
    "01-01-introduction", "01-01-quiz-introduction", "01-01-builder-backgrounds-borders",
    "01-02-simple-selectors", "01-02-quiz-simple-selectors", "01-03-builder-festival-notice-board",
    "01-04-css-combinators",
    "01-04-quiz-css-combinators",
  ]);
  assert.deepEqual(advanced.levels.map((level) => level.id), [
    "01-05-interactive-pseudo-classes", "01-05-quiz-interactive-pseudo-classes",
    "01-06-position-and-language", "01-06-quiz-position-and-language",
    "01-07-before-spikes", "01-08-attribute-route", "01-09-builder-festival-schedule-selectors",
    "01-10-quiz-selector-detective",
  ]);
  const { getLevelRouteParams } = await import("../app/level-route-params.ts");
  const routes = getLevelRouteParams();
  for (const level of advanced.levels) {
    assert.ok(routes.some((route) => route.locale === "en-US" && route.world === "advanced-selectors" && route.level === level.id));
    assert.ok(routes.some((route) => route.locale === "en-US" && route.world === "selectors" && route.level === level.id));
  }
});

test("legacy selector routes resolve moved levels without accepting unrelated worlds", async () => {
  const { findRoutedLevel } = await import("../app/level-routes.ts");
  const basic = { levelId: "basic", worldId: "selectors" };
  const advanced = { levelId: "advanced", worldId: "advanced-selectors" };
  assert.equal(findRoutedLevel([basic, advanced], "advanced", "selectors"), advanced);
  assert.equal(findRoutedLevel([basic, advanced], "advanced", "advanced-selectors"), advanced);
  assert.equal(findRoutedLevel([basic, advanced], "advanced", "examples"), undefined);
  assert.equal(findRoutedLevel([basic, advanced], "basic", "advanced-selectors"), undefined);
});

test("Selector Detective registers and loads its complete quiz", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const pathname = new URL(url, "http://localhost").pathname;
    try {
      return new Response(await readFile(path.join("public", pathname.slice(1))));
    } catch (error) {
      if (error.code === "ENOENT") return new Response("", { status: 404 });
      throw error;
    }
  };
  try {
    const campaign = await loadCampaign();
    const entry = campaign.levels.find((level) => level.levelId === "01-10-quiz-selector-detective");
    assert.equal(entry.worldId, "advanced-selectors");
    assert.equal(entry.kind, "quiz");
    const loaded = await loadLevel(entry);
    assert.equal(loaded.kind, "quiz");
    assert.equal(loaded.learningObjectives.length, 4);
    assert.equal(loaded.quiz.questions.length, 4);
    for (const [index, question] of loaded.quiz.questions.entries()) {
      assert.ok(question.answer >= 0 && question.answer < question.choices.length);
      assert.ok(question.choices.length >= 2 && question.explanation);
      if (index > 0) assert.ok(question.explanationExample);
      assert.equal(question.questionExample, undefined);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

const { loadCampaign, loadLevel } = await import("../app/level-loader.ts");
const { LEVEL_INDEX_VERSION } = await import("../app/level-index-version.ts");

test("Color and Contrast Check registers and loads all six questions", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const pathname = new URL(url, "http://localhost").pathname;
    try {
      return new Response(await readFile(path.join("public", pathname.slice(1))));
    } catch (error) {
      if (error.code === "ENOENT") return new Response("", { status: 404 });
      throw error;
    }
  };
  try {
    const campaign = await loadCampaign();
    const entry = campaign.levels.find((level) => level.levelId === "03-08-quiz-color-and-contrast-check");
    assert.ok(entry);
    assert.equal(entry.worldId, "css-foundations");
    assert.equal(entry.kind, "quiz");
    const loaded = await loadLevel(entry);
    assert.equal(loaded.kind, "quiz");
    assert.equal(loaded.quiz.example.title, "Garden concert poster");
    assert.equal(loaded.quiz.questions.length, 6);
    for (const [index, question] of loaded.quiz.questions.entries()) {
      assert.ok(question.answer >= 0 && question.answer < question.choices.length);
      assert.ok(question.choices.length >= 3 && question.explanation);
      assert.equal(question.questionExample, undefined);
      if (index >= 3) {
        assert.ok(question.explanationExample?.html?.trim());
        assert.ok(question.explanationExample?.css?.trim());
      }
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Festival Palette Studio registers after the color quiz and loads its builder reference", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const pathname = new URL(url, "http://localhost").pathname;
    try {
      return new Response(await readFile(path.join("public", pathname.slice(1))));
    } catch (error) {
      if (error.code === "ENOENT") return new Response("", { status: 404 });
      throw error;
    }
  };
  try {
    const campaign = await loadCampaign();
    const quizIndex = campaign.levels.findIndex((level) => level.levelId === "03-08-quiz-color-and-contrast-check");
    const builderIndex = campaign.levels.findIndex((level) => level.levelId === "03-09-builder-festival-palette-studio");
    const entry = campaign.levels[builderIndex];
    assert.ok(quizIndex >= 0 && builderIndex === quizIndex + 1);
    assert.ok(entry);
    assert.equal(entry.worldId, "css-foundations");
    assert.equal(entry.kind, "builder");
    const loaded = await loadLevel(entry);
    assert.equal(loaded.kind, "builder");
    assert.equal(loaded.learningObjectives.length, 3);
    assert.equal(loaded.source.solutionHtml, "index.html");
    assert.equal(loaded.source.solutionCss, "solution.css");
    assert.deepEqual(loaded.builder.viewports, [{ width: 360, height: 420 }]);
    assert.equal(loaded.builder.references[0].image, "/game/levels/03-09-builder-festival-palette-studio/references/360x420-reference.png");
    assert.equal(loaded.scoring.htmlBudget, 65);
    assert.equal(loaded.scoring.cssBudget, 45);
    assert.equal(loaded.restrictions.readonlyHtml, true);
    assert.equal(loaded.restrictions.readonlyCss, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("campaign reads only the index and shared configuration until a level is opened", async () => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  const index = {
    version: 3,
    worlds: [
      { id: "selectors", name: "Selectors", levels: [
        { id: "01-01-first", name: "First", shortDescription: "First level" },
        { id: "01-02-quiz", name: "Quiz", shortDescription: "Quiz level", kind: "quiz", version: 4 },
        { id: "01-03-hidden", name: "Hidden", shortDescription: "Hidden level", hidden: true },
      ] },
      { id: "advanced-selectors", name: "Advanced Selectors", levels: [
        { id: "01-04-hidden", name: "Hidden advanced", shortDescription: "Hidden level", hidden: true },
      ] },
    ],
  };
  globalThis.fetch = async (url) => {
    requests.push(url);
    if (url === `/game/levels/levels.en-US.json?v=${LEVEL_INDEX_VERSION}`) return new Response(JSON.stringify(index));
    if (url === "/game/gameobjects.yaml?v=3") return new Response("objects: []");
    if (url === "/game/levels/01-02-quiz/level.yaml?v=4") {
      return new Response("levelId: 01-02-quiz\nkind: quiz\nlearningObjectives: [Answer a question]\nscoring: { parSeconds: 60, htmlBudget: 0, cssBudget: 0 }\n");
    }
    return new Response("", { status: 404 });
  };
  try {
    const campaign = await loadCampaign();
    assert.deepEqual(requests, [`/game/levels/levels.en-US.json?v=${LEVEL_INDEX_VERSION}`, "/game/gameobjects.yaml?v=3"]);
    assert.deepEqual(campaign.levels.map((level) => level.levelId), ["01-01-first", "01-02-quiz"]);
    assert.equal(campaign.levels[1].kind, "quiz");
    const loaded = await loadLevel(campaign.levels[1]);
    assert.equal(loaded.kind, "quiz");
    assert.ok(requests.slice(2).every((url) => url.startsWith("/game/levels/01-02-quiz/") && url.endsWith("?v=4")));
    assert.ok(requests.includes("/game/levels/01-02-quiz/level.yaml?v=4"));
    const hidden = await loadCampaign("en-US", { directLevelId: "01-03-hidden", directWorldId: "selectors" });
    assert.equal(hidden.levels.at(-1).hidden, true);
    const movedHidden = await loadCampaign("en-US", { directLevelId: "01-04-hidden", directWorldId: "selectors" });
    assert.equal(movedHidden.levels.at(-1).worldId, "advanced-selectors");
    const unrelatedHidden = await loadCampaign("en-US", { directLevelId: "01-04-hidden", directWorldId: "examples" });
    assert.equal(unrelatedHidden.levels.some((level) => level.levelId === "01-04-hidden"), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});


test("builder data and legacy example data both load as builders", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const pathname = new URL(url, "http://localhost").pathname;
    try {
      return new Response(await readFile(path.join("public", pathname.slice(1))));
    } catch (error) {
      if (error.code === "ENOENT") return new Response("", { status: 404 });
      throw error;
    }
  };
  try {
    const campaign = await loadCampaign();
    for (const id of ["01-01-builder-backgrounds-borders", "01-03-builder-festival-notice-board", "01-09-builder-festival-schedule-selectors", "03-06-builder-repair-festival-theme", "01-10-boss-newsletter"]) {
      const entry = campaign.levels.find((level) => level.levelId === id);
      assert.equal(entry.kind, "builder");
      const level = await loadLevel(entry);
      assert.equal(level.kind, "builder");
      assert.ok(level.builder.instructions);
      assert.ok(level.builder.references.length);
      assert.doesNotMatch(level.objectiveHtml, /^## Boss:/m);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Color-Code Express registers its local CSS guard", async () => {
  const index = JSON.parse(await readFile("public/game/levels/levels.en-US.json", "utf8"));
  const world = index.worlds.find((entry) => entry.id === "css-foundations");
  assert.ok(world);
  const entry = world.levels.find((level) => level.id === "03-07-color-code-express");
  assert.ok(entry);

  const directory = "public/game/levels/03-07-color-code-express";
  const definition = parse(await readFile(path.join(directory, "level.yaml"), "utf8"));
  const [systemCss, html] = await Promise.all([
    readFile(path.join(directory, "system.css"), "utf8"),
    readFile(path.join(directory, "index.html"), "utf8"),
  ]);
  assert.equal(entry.kind ?? "runner", "runner");
  assert.equal(definition.kind, "runner");
  assert.equal(definition.source.systemCss, "system.css");
  assert.deepEqual(definition.restrictions.forbiddenProperties, ["transform", "scale", "zoom"]);
  assert.match(systemCss, /transform: none !important/);
  assert.equal(html.includes("data-color"), false);
});

test("saved legacy builder levels are migrated without losing settings", async () => {
  const { createBlankLevel, readSavedLevels } = await import("../app/level-library.ts");
  const { LEVEL_STORAGE_KEY } = await import("../app/level-types.ts");
  const initial = createBlankLevel();
  const { builder, ...rest } = initial;
  const values = new Map([[LEVEL_STORAGE_KEY, JSON.stringify([{ ...rest, kind: "boss", boss: builder }])]]);
  const originalWindow = globalThis.window;
  globalThis.window = { localStorage: {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  } };
  try {
    const [migrated] = readSavedLevels();
    assert.equal(migrated.kind, "builder");
    assert.deepEqual(migrated.builder, builder);
    assert.equal("boss" in JSON.parse(values.get(LEVEL_STORAGE_KEY))[0], false);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test("admin loader normalizes new and legacy builder definitions", async () => {
  const { readPublicLevel } = await import("../app/public-level-store.ts");
  for (const [world, id] of [["selectors", "01-01-builder-backgrounds-borders"], ["examples", "01-10-boss-newsletter"]]) {
    const level = await readPublicLevel("en-US", world, id);
    assert.equal(level.kind, "builder");
    assert.ok(level.builder.instructions);
    assert.ok(level.builder.references.length);
    assert.doesNotMatch(level.objectiveHtml, /^## Boss:/m);
  }
});

test("level loader preserves allowed selectors and property values", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const pathname = new URL(url, "http://localhost").pathname;
    try {
      const content = await readFile(path.join("public", pathname.slice(1)), "utf8");
      if (pathname.endsWith("/03-12-builder-festival-page-flow/level.yaml")) {
        const definition = parse(content);
        definition.restrictions.allowedSelectors = [" .bridge ", "#portal"];
        definition.restrictions.allowedProperties = ["padding", " margin-left: 16px "];
        return new Response(JSON.stringify(definition));
      }
      return new Response(content);
    } catch (error) {
      if (error.code === "ENOENT") return new Response("", { status: 404 });
      throw error;
    }
  };
  try {
    const campaign = await loadCampaign();
    const loaded = await loadLevel(campaign.levels.find((entry) => entry.levelId === "03-12-builder-festival-page-flow"));
    assert.deepEqual(loaded.restrictions.allowedSelectors, [".bridge", "#portal"]);
    assert.deepEqual(loaded.restrictions.allowedProperties, ["padding", "margin-left: 16px"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

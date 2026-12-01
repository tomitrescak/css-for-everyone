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
    "01-02-simple-selectors", "01-02-quiz-simple-selectors", "01-04-css-combinators",
    "01-04-quiz-css-combinators",
  ]);
  assert.deepEqual(advanced.levels.map((level) => level.id), [
    "01-05-interactive-pseudo-classes", "01-05-quiz-interactive-pseudo-classes",
    "01-06-position-and-language", "01-06-quiz-position-and-language",
    "01-07-before-spikes", "01-08-attribute-route",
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

const { loadCampaign, loadLevel } = await import("../app/level-loader.ts");
const { LEVEL_INDEX_VERSION } = await import("../app/level-index-version.ts");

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
    for (const id of ["01-01-builder-backgrounds-borders", "01-10-boss-newsletter"]) {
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

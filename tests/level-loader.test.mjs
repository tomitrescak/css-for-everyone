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
const { loadCampaign, loadLevel } = await import("../app/level-loader.ts");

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
    ],
  };
  globalThis.fetch = async (url) => {
    requests.push(url);
    if (url === "/game/levels/levels.en-US.json") return new Response(JSON.stringify(index));
    if (url === "/game/gameobjects.yaml?v=3") return new Response("objects: []");
    if (url === "/game/levels/01-02-quiz/level.yaml?v=4") {
      return new Response("levelId: 01-02-quiz\nkind: quiz\nlearningObjectives: [Answer a question]\nscoring: { parSeconds: 60, htmlBudget: 0, cssBudget: 0 }\n");
    }
    return new Response("", { status: 404 });
  };
  try {
    const campaign = await loadCampaign();
    assert.deepEqual(requests, ["/game/levels/levels.en-US.json", "/game/gameobjects.yaml?v=3"]);
    assert.deepEqual(campaign.levels.map((level) => level.levelId), ["01-01-first", "01-02-quiz"]);
    assert.equal(campaign.levels[1].kind, "quiz");
    const loaded = await loadLevel(campaign.levels[1]);
    assert.equal(loaded.kind, "quiz");
    assert.ok(requests.slice(2).every((url) => url.startsWith("/game/levels/01-02-quiz/") && url.endsWith("?v=4")));
    assert.ok(requests.includes("/game/levels/01-02-quiz/level.yaml?v=4"));
    const hidden = await loadCampaign("en-US", { directLevelId: "01-03-hidden", directWorldId: "selectors" });
    assert.equal(hidden.levels.at(-1).hidden, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import * as campaign from "../app/campaign-progress.ts";

const preferences = { name: "Alex", showTutorials: false, gameSpeed: 2 };
const solution = { html: "<main>Saved</main>", css: "main { color: red; }" };

test("speed preferences accept supported rates and older saved preferences", () => {
  assert.equal(
    campaign.isPlayerPreferences({ name: "Alex", showTutorials: false }),
    true,
  );
  for (const gameSpeed of [0.25, 0.5, 1, 1.5, 2, 4, 8]) {
    assert.equal(
      campaign.isPlayerPreferences({ ...preferences, gameSpeed }),
      true,
    );
  }
  for (const gameSpeed of [0, -1, 3, 16, "2", null]) {
    assert.equal(
      campaign.isPlayerPreferences({ ...preferences, gameSpeed }),
      false,
    );
  }
});

function browser(local = new Map()) {
  const session = new Map();
  globalThis.window = {
    location: { href: "http://localhost:3000/" },
    localStorage: {
      getItem: (key) => local.get(key) ?? null,
      setItem: (key, value) => local.set(key, value),
    },
    sessionStorage: {
      getItem: (key) => session.get(key) ?? null,
      setItem: (key, value) => session.set(key, value),
      removeItem: (key) => session.delete(key),
    },
    setTimeout,
    clearTimeout,
    dispatchEvent() {},
  };
  campaign.captureProgressStore("?store=");
  return local;
}

test("local preferences migrate into campaign data and survive solution saves", async () => {
  const local = browser(
    new Map([[campaign.PLAYER_PREFERENCES_KEY, JSON.stringify(preferences)]]),
  );
  assert.deepEqual(campaign.readPlayerPreferences(), preferences);
  await campaign.persistPlayerPreferences(preferences);
  campaign.saveCampaignSolution("en-US", "01-test", solution);
  const state = JSON.parse(
    local.get(campaign.campaignStateStorageKey("en-US")),
  );
  assert.deepEqual(state.preferences, preferences);
  assert.deepEqual(state.solutions["01-test"], solution);
});

test("remote preferences never access local storage and use a preferences-only POST", async () => {
  browser();
  campaign.captureProgressStore("?store=/api/progress");
  window.localStorage = {
    getItem() {
      throw new Error("Remote state must not read local storage");
    },
    setItem() {
      throw new Error("Remote state must not write local storage");
    },
  };
  const posts = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, options) => {
    if (options.method === "GET") {
      return Response.json({
        progress: {},
        solutions: { "01-test": solution },
      });
    }
    posts.push(JSON.parse(options.body));
    return Response.json({ ok: true });
  };
  try {
    await campaign.loadCampaignState("en-US");
    assert.equal(campaign.readPlayerPreferences(), null);
    await campaign.persistPlayerPreferences(preferences);
    assert.deepEqual(posts, [{ preferences }]);
    assert.deepEqual(
      campaign.readCampaignSolution("en-US", "01-test"),
      solution,
    );
    assert.deepEqual(campaign.readPlayerPreferences(), preferences);
    globalThis.fetch = async () =>
      Response.json({
        progress: {},
        solutions: {},
        preferences,
      });
    await campaign.loadCampaignState("en-US");
    assert.deepEqual(campaign.readPlayerPreferences(), preferences);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("a failed remote preference save is reported and does not replace loaded preferences", async () => {
  browser();
  campaign.captureProgressStore("?store=/api/progress");
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(null, { status: 500 });
  try {
    await assert.rejects(campaign.persistPlayerPreferences(preferences), /500/);
    assert.equal(campaign.readPlayerPreferences(), null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("the disk API merges preferences and level deltas without losing either", async () => {
  const directory = await mkdtemp(
    path.join(os.tmpdir(), "gem-runner-preferences-"),
  );
  const originalCwd = process.cwd();
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === "@/app/campaign-progress") {
        return {
          url: new URL("../app/campaign-progress.ts", import.meta.url).href,
          shortCircuit: true,
        };
      }
      return nextResolve(specifier, context);
    },
  });
  try {
    process.chdir(directory);
    const api = await import("../app/api/progress/route.demo.ts");
    process.chdir(originalCwd);
    const initial = await (await api.GET()).json();
    assert.deepEqual(initial, { progress: {}, solutions: {} });
    const post = (body) =>
      api.POST(
        new Request("http://localhost/api/progress", {
          method: "POST",
          body: JSON.stringify(body),
        }),
      );
    const responses = await Promise.all([
      post({ preferences }),
      post({ levelId: "01-test", solution }),
    ]);
    assert.deepEqual(
      responses.map((response) => response.status),
      [200, 200],
    );
    const state = await (await api.GET()).json();
    assert.deepEqual(state, {
      progress: {},
      solutions: { "01-test": solution },
      preferences,
    });
    assert.deepEqual(
      JSON.parse(
        await readFile(
          path.join(directory, "demo-storage/progress.json"),
          "utf8",
        ),
      ),
      state,
    );
    assert.equal(
      (await post({ preferences: { ...preferences, highlightTiles: true } }))
        .status,
      400,
    );
    assert.equal(
      (await post({ preferences, levelId: "01-test", solution })).status,
      400,
    );
    assert.equal(
      (await post({ preferences: { ...preferences, gameSpeed: 3 } })).status,
      400,
    );
  } finally {
    process.chdir(originalCwd);
    hooks.deregister();
    await rm(directory, { recursive: true, force: true });
  }
});

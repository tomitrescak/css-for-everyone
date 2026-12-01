import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { parse } from "yaml";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("./") && !/\.\w+$/.test(specifier)) specifier += ".ts";
    return nextResolve(specifier, context);
  },
});

test("builder captures become static, versioned assets and survive subsequent saves and renames", async () => {
  const originalDirectory = process.cwd();
  const directory = await mkdtemp(path.join(os.tmpdir(), "builder-reference-store-"));
  try {
    process.chdir(directory);
    await mkdir("public/game/levels", { recursive: true });
    await mkdir("public/game/examples", { recursive: true });
    await writeFile("public/game/levels/levels.en-US.json", JSON.stringify({ version: 7, worlds: [{ id: "selectors", name: "Selectors", levels: [] }, { id: "examples", name: "Examples", levels: [] }] }));
    const { createBlankLevel } = await import("../app/level-library.ts");
    const { createPublicLevel, readPublicIndex, readPublicLevel, renamePublicLevel, writePublicLevel } = await import("../app/public-level-store.ts");
    const { withBuilderAssetVersion } = await import("../app/content-version.ts");
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lX0AAAAASUVORK5CYII=", "base64");
    const dataUrl = `data:image/png;base64,${png.toString("base64")}`;
    const level = createBlankLevel();
    level.kind = "builder";
    level.restrictions.allowedSelectors = [" .card "];
    level.restrictions.allowedProperties = ["padding: 12px"];
    level.builder.references = [{ width: 1, height: 1, image: dataUrl, mask: dataUrl }];

    await createPublicLevel("en-US", "selectors", level);
    let saved = await readPublicLevel("en-US", "selectors", level.levelId);
    assert.deepEqual(saved.restrictions.allowedSelectors, [".card"]);
    assert.deepEqual(saved.restrictions.allowedProperties, ["padding: 12px"]);
    const [reference] = saved.builder.references;
    for (const field of ["image", "mask"]) {
      assert.equal(reference[field], `/game/levels/${level.levelId}/references/1x1-${field === "image" ? "reference" : "mask"}.png`);
      assert.deepEqual(await readFile(path.join("public", reference[field])), png);
      assert.equal(withBuilderAssetVersion(reference[field], saved.contentVersion), `${reference[field]}?v=7`);
      assert.equal(withBuilderAssetVersion(`${reference[field]}?v=old#test`, saved.contentVersion), `${reference[field]}?v=7#test`);
    }
    const definition = parse(await readFile(`public/game/levels/${level.levelId}/level.yaml`, "utf8"));
    assert.deepEqual(definition.builder.references, [reference]);
    assert.deepEqual(definition.restrictions.allowedSelectors, [".card"]);
    assert.deepEqual(definition.restrictions.allowedProperties, ["padding: 12px"]);
    assert.doesNotMatch(JSON.stringify(definition), /data:image/);

    await writeFile("public/game/levels/levels.fr-FR.json", JSON.stringify({ version: "12", worlds: [{ id: "selectors", name: "Selectors", levels: [{ id: level.levelId }] }] }));
    const updatedPng = Buffer.concat([png, Buffer.from([1])]);
    const updatedCapture = `data:image/png;base64,${updatedPng.toString("base64")}`;
    await writePublicLevel("en-US", "selectors", { ...saved, builder: { ...saved.builder, references: [{ width: 1, height: 1, image: updatedCapture, mask: updatedCapture }] } });
    saved = await readPublicLevel("en-US", "selectors", level.levelId);
    assert.deepEqual(saved.builder.references, [reference]);
    assert.equal(saved.contentVersion, "13");
    assert.equal(withBuilderAssetVersion(reference.image, saved.contentVersion), `${reference.image}?v=13`);
    assert.deepEqual(await readFile(path.join("public", reference.image)), updatedPng);
    assert.equal((await readPublicIndex("fr-FR")).worlds[0].levels[0].version, "13");
    const renamed = { ...saved, levelId: "01-02-renamed" };
    await renamePublicLevel("en-US", "selectors", level.levelId, renamed);
    saved = await readPublicLevel("en-US", "selectors", renamed.levelId);
    for (const field of ["image", "mask"]) {
      assert.ok(saved.builder.references[0][field].startsWith(`/game/levels/${renamed.levelId}/references/`));
      assert.deepEqual(await readFile(path.join("public", saved.builder.references[0][field])), updatedPng);
    }

    const example = createBlankLevel(3);
    example.kind = "builder";
    example.builder.references = [{ width: 1, height: 1, image: dataUrl, mask: dataUrl }];
    await createPublicLevel("en-US", "examples", example);
    const savedExample = await readPublicLevel("en-US", "examples", example.levelId);
    assert.ok(savedExample.builder.references[0].image.startsWith(`/game/examples/${example.levelId}/references/`));
    assert.deepEqual(await readFile(path.join("public", savedExample.builder.references[0].mask)), png);

    const malformed = { ...saved, builder: { ...saved.builder, references: [{ width: 2, height: 1, image: dataUrl, mask: dataUrl }] } };
    await assert.rejects(writePublicLevel("en-US", "selectors", malformed), /valid PNG matching 2 × 1/);
    assert.deepEqual((await readPublicLevel("en-US", "selectors", renamed.levelId)).builder.references, saved.builder.references);
    const external = { ...saved, builder: { ...saved.builder, references: [{ width: 1, height: 1, image: "https://example.com/image.png" }] } };
    await assert.rejects(writePublicLevel("en-US", "selectors", external), /public \/game\/ asset/);
    const duplicate = { ...saved, builder: { ...saved.builder, references: [saved.builder.references[0], saved.builder.references[0]] } };
    await assert.rejects(writePublicLevel("en-US", "selectors", duplicate), /Duplicate builder reference viewport/);
    assert.equal((await readPublicLevel("en-US", "selectors", renamed.levelId)).contentVersion, saved.contentVersion);
  } finally {
    process.chdir(originalDirectory);
    await rm(directory, { recursive: true, force: true });
  }
});

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const source = process.cwd();
const indexPath = "public/game/levels/levels.en-US.json";
const versionPath = "app/level-index-version.ts";

function fixture(t) {
  const root = mkdtempSync(path.join(tmpdir(), "level-hook-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" });
  const write = (file, value) => {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, value);
  };
  const read = (file) => readFileSync(path.join(root, file), "utf8");
  run("init", "-q");
  run("config", "user.name", "Test");
  run("config", "user.email", "test@example.com");
  write(indexPath, `${JSON.stringify({
    version: "3",
    worlds: [
      { id: "selectors", levels: [{ id: "first" }, { id: "second", version: 8 }] },
      { id: "examples", levels: [{ id: "demo", version: "release" }] },
    ],
  }, null, 2)}\n`);
  write(versionPath, "export const LEVEL_INDEX_VERSION = 1;\n");
  write("public/game/levels/first/index.html", "before");
  write("public/game/levels/second/index.css", "before");
  write("public/game/examples/demo/en-US/tutorial.md", "before");
  run("add", ".");
  run("commit", "-qm", "initial");
  mkdirSync(path.join(root, ".githooks"));
  mkdirSync(path.join(root, "scripts"));
  copyFileSync(path.join(source, ".githooks/pre-commit"), path.join(root, ".githooks/pre-commit"));
  chmodSync(path.join(root, ".githooks/pre-commit"), 0o755);
  copyFileSync(path.join(source, "scripts/bump-level-versions.mjs"), path.join(root, "scripts/bump-level-versions.mjs"));
  run("config", "core.hooksPath", ".githooks");
  const hook = () => spawnSync("node", ["scripts/bump-level-versions.mjs"], { cwd: root, encoding: "utf8" });
  const index = () => JSON.parse(read(indexPath));
  return { root, run, write, read, hook, index };
}

test("commit bumps only affected levels, including examples, and stages the index", (t) => {
  const f = fixture(t);
  f.write("public/game/levels/first/index.html", "staged");
  f.write("public/game/levels/second/index.css", "staged");
  f.write("public/game/examples/demo/en-US/tutorial.md", "staged");
  f.run("add", "public/game/levels/first/index.html", "public/game/levels/second/index.css", "public/game/examples/demo/en-US/tutorial.md");
  f.write("public/game/levels/first/index.html", "unstaged");
  f.run("commit", "-qm", "update levels");
  const index = f.index();
  assert.equal(index.worlds[0].levels[0].version, "4");
  assert.equal(index.worlds[0].levels[1].version, 9);
  assert.equal(index.worlds[1].levels[0].version, "release-1");
  assert.equal(f.run("show", `HEAD:${versionPath}`), "export const LEVEL_INDEX_VERSION = 2;\n");
  assert.equal(JSON.parse(f.run("show", `HEAD:${indexPath}`)).worlds[0].levels[0].version, "4");
  assert.equal(f.run("show", "HEAD:public/game/levels/first/index.html"), "staged");
  assert.equal(f.read("public/game/levels/first/index.html"), "unstaged");
});

test("installed hook works when Git's PATH does not include Node", (t) => {
  const f = fixture(t);
  copyFileSync(path.join(source, "scripts/install-git-hooks.mjs"), path.join(f.root, "scripts/install-git-hooks.mjs"));
  execFileSync(process.execPath, ["scripts/install-git-hooks.mjs"], { cwd: f.root });
  assert.equal(f.run("config", "--local", "--get", "gemrunner.nodePath").trim(), process.execPath);
  const bin = path.join(f.root, "git-only-bin");
  mkdirSync(bin);
  const gitPath = execFileSync("which", ["git"], { encoding: "utf8" }).trim();
  symlinkSync(gitPath, path.join(bin, "git"));
  f.write("public/game/levels/first/index.html", "changed");
  f.run("add", "public/game/levels/first/index.html");
  const result = spawnSync(gitPath, ["commit", "-qm", "GUI-style commit"], {
    cwd: f.root,
    env: { ...process.env, PATH: bin },
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(f.run("show", `HEAD:${indexPath}`)).worlds[0].levels[0].version, "4");
});

test("retries do not bump twice; the next commit bumps again", (t) => {
  const f = fixture(t);
  f.write("public/game/levels/first/index.html", "changed");
  f.run("add", "public/game/levels/first/index.html");
  assert.equal(f.hook().status, 0);
  assert.equal(f.hook().status, 0);
  assert.equal(f.index().worlds[0].levels[0].version, "4");
  assert.equal(f.read(versionPath), "export const LEVEL_INDEX_VERSION = 2;\n");
  f.run("commit", "-qm", "first change");
  f.write("public/game/levels/first/index.html", "changed again");
  f.run("add", "public/game/levels/first/index.html");
  f.run("commit", "-qm", "second change");
  assert.equal(f.index().worlds[0].levels[0].version, "5");
  assert.equal(f.read(versionPath), "export const LEVEL_INDEX_VERSION = 3;\n");
});

test("unstaged index edits block the hook without staging or overwriting them", (t) => {
  const f = fixture(t);
  f.write("public/game/levels/first/index.html", "changed");
  f.run("add", "public/game/levels/first/index.html");
  const originalIndex = f.run("show", `:${indexPath}`);
  const unstagedIndex = `${originalIndex} `;
  f.write(indexPath, unstagedIndex);
  const result = f.hook();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /unstaged changes/);
  assert.equal(f.read(indexPath), unstagedIndex);
  assert.equal(f.run("show", `:${indexPath}`), originalIndex);
});

test("preserves staged index changes and updates every affected locale", (t) => {
  const f = fixture(t);
  const stagedIndex = f.index();
  stagedIndex.worlds[0].levels[1].name = "Edited name";
  f.write(indexPath, `${JSON.stringify(stagedIndex, null, 2)}\n`);
  const otherIndex = "public/game/levels/levels.fr-FR.json";
  f.write(otherIndex, f.read(indexPath));
  f.write("public/game/levels/first/index.html", "changed");
  f.run("add", indexPath, otherIndex, "public/game/levels/first/index.html");
  assert.equal(f.hook().status, 0);
  assert.equal(f.index().worlds[0].levels[1].name, "Edited name");
  assert.equal(JSON.parse(f.run("show", `:${indexPath}`)).worlds[0].levels[0].version, "4");
  assert.equal(JSON.parse(f.run("show", `:${otherIndex}`)).worlds[0].levels[0].version, "4");
  assert.equal(f.run("show", `:${versionPath}`), "export const LEVEL_INDEX_VERSION = 2;\n");
});

test("deletions and renames bump both affected indexed levels", (t) => {
  const f = fixture(t);
  f.run("mv", "public/game/levels/first/index.html", "public/game/levels/second/moved.html");
  f.run("rm", "public/game/examples/demo/en-US/tutorial.md");
  assert.equal(f.hook().status, 0);
  assert.equal(f.index().worlds[0].levels[0].version, "4");
  assert.equal(f.index().worlds[0].levels[1].version, 9);
  assert.equal(f.index().worlds[1].levels[0].version, "release-1");
});

test("unrelated and unregistered files do not change the index", (t) => {
  const f = fixture(t);
  const originalIndex = f.read(indexPath);
  f.write("public/game/levels/unregistered/index.css", "new");
  f.write("app/campaign.module.css", "changed");
  f.run("add", "public/game/levels/unregistered/index.css", "app/campaign.module.css");
  assert.equal(f.hook().status, 0);
  assert.equal(f.read(indexPath), originalIndex);
  assert.equal(f.run("diff", "--cached", "--name-only", "--", indexPath), "");
  assert.equal(f.read(versionPath), "export const LEVEL_INDEX_VERSION = 1;\n");
});

test("index-only changes bump the index URL once", (t) => {
  const f = fixture(t);
  const index = f.index();
  index.worlds[0].levels[0].name = "Changed title";
  f.write(indexPath, `${JSON.stringify(index, null, 2)}\n`);
  f.run("add", indexPath);
  assert.equal(f.hook().status, 0);
  assert.equal(f.hook().status, 0);
  assert.equal(f.run("show", `:${versionPath}`), "export const LEVEL_INDEX_VERSION = 2;\n");
});

test("a manually bumped level still bumps the index URL", (t) => {
  const f = fixture(t);
  const index = f.index();
  index.worlds[0].levels[0].version = "99";
  f.write(indexPath, `${JSON.stringify(index, null, 2)}\n`);
  f.write("public/game/levels/first/index.html", "changed");
  f.run("add", indexPath, "public/game/levels/first/index.html");
  assert.equal(f.hook().status, 0);
  assert.equal(f.index().worlds[0].levels[0].version, "99");
  assert.equal(f.run("show", `:${versionPath}`), "export const LEVEL_INDEX_VERSION = 2;\n");
});

test("unstaged URL version changes block all automatic updates", (t) => {
  const f = fixture(t);
  f.write("public/game/levels/first/index.html", "changed");
  f.run("add", "public/game/levels/first/index.html");
  f.write(versionPath, "export const LEVEL_INDEX_VERSION = 99;\n");
  const result = f.hook();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /unstaged changes/);
  assert.equal(f.read(versionPath), "export const LEVEL_INDEX_VERSION = 99;\n");
  assert.equal(f.index().worlds[0].levels[0].version, undefined);
  assert.equal(f.run("diff", "--cached", "--name-only", "--", indexPath), "");
});


test("missing staged URL version fails before changing indexes", (t) => {
  const f = fixture(t);
  f.run("rm", "--cached", versionPath);
  f.write("public/game/levels/first/index.html", "changed");
  f.run("add", "public/game/levels/first/index.html");
  const result = f.hook();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Stage it before committing/);
  assert.equal(f.index().worlds[0].levels[0].version, undefined);
});

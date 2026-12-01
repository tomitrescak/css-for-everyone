import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const root = spawnSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" });
if (root.status !== 0 || path.resolve(root.stdout.trim()) !== process.cwd()) {
  console.log("Skipping Git hook installation outside the repository checkout.");
  process.exit(0);
}

const config = spawnSync("git", ["config", "--get", "core.hooksPath"], { encoding: "utf8" });
if (config.status !== 0 && config.status !== 1) {
  throw new Error(`Could not read core.hooksPath: ${config.stderr.trim()}`);
}
const configuredPath = config.stdout.trim();
if (configuredPath && configuredPath !== ".githooks") {
  throw new Error(`Git hooks are already configured at ${configuredPath}; install .githooks/pre-commit there manually.`);
}
if (!configuredPath) {
  const existingHook = execFileSync("git", ["rev-parse", "--git-path", "hooks/pre-commit"], { encoding: "utf8" }).trim();
  if (existsSync(existingHook)) {
    throw new Error(`An existing pre-commit hook was found at ${existingHook}; integrate .githooks/pre-commit manually.`);
  }
  execFileSync("git", ["config", "--local", "core.hooksPath", ".githooks"]);
}
execFileSync("git", ["config", "--local", "gemrunner.nodePath", process.execPath]);
console.log("Git hooks configured at .githooks.");

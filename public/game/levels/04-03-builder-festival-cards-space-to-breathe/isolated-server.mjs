// Temporary copy avoids sharing Next's .next cache or changing another server.
import { cp, mkdtemp, rm, symlink } from "node:fs/promises";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";

const root = process.cwd();
const dir = await mkdtemp(path.join(tmpdir(), "festival-cards-next-"));
for (const name of ["app", "public", "next.config.ts", "package.json", "tsconfig.json", "next-env.d.ts"]) {
  await cp(path.join(root, name), path.join(dir, name), { recursive: true });
}
await symlink(path.join(root, "node_modules"), path.join(dir, "node_modules"));
const server = spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "dev", "--webpack", "-p", process.env.PORT ?? "31287"], {
  cwd: dir, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
});
const shutdown = () => { if (server.exitCode === null) server.kill("SIGTERM"); };
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
const code = await new Promise((resolve) => server.on("exit", resolve));
await rm(dir, { recursive: true, force: true });
process.exitCode = code ?? 0;

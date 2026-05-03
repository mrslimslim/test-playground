import { cp, mkdir, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

const validation = spawnSync(process.execPath, [path.join(root, "scripts/validate-site.mjs")], {
  cwd: root,
  encoding: "utf8",
  stdio: "inherit"
});

if (validation.status !== 0) {
  process.exit(validation.status ?? 1);
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

for (const item of ["index.html", "styles.css", "main.js", "assets"]) {
  await cp(path.join(root, item), path.join(dist, item), { recursive: true });
}

console.log("Built static site into dist/.");

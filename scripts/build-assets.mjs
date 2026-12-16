import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const outDir = resolve(root, "dist");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

for (const entry of ["index.html", "styles.css", "script.js", "assets"]) {
  cpSync(resolve(root, entry), resolve(outDir, entry), { recursive: true });
}

console.log("Built static assets into ./dist");

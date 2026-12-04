import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Locate the pi-coding-agent package.json. Order:
// 1. A node_modules tree above this checkout (npm ci installs the dev
//    dependencies; CI runs without a Pi managed install).
// 2. Pi's managed install (~/.pi/agent/install) for local development.
const here = dirname(fileURLToPath(new URL(".", import.meta.url)));

function findInNodeModules(start) {
  let dir = start;
  for (;;) {
    const candidate = join(
      dir,
      "node_modules",
      "@earendil-works",
      "pi-coding-agent",
      "package.json",
    );
    if (existsSync(candidate)) return candidate;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

let manifest = findInNodeModules(here);

if (!manifest) {
  const install = join(homedir(), ".pi/agent/install");
  const versionFile = join(install, "current-version");
  if (existsSync(versionFile)) {
    const version = readFileSync(versionFile, "utf8").trim();
    const candidate = join(
      install,
      "releases",
      version,
      "node_modules",
      "@earendil-works",
      "pi-coding-agent",
      "package.json",
    );
    if (existsSync(candidate)) manifest = candidate;
  }
}

if (!manifest) {
  throw new Error(
    "Install Pi peer dependencies before running tests " +
      "(npm ci, or install Pi for the managed-install fallback)",
  );
}

export const r = createRequire(manifest);
export const base = join(manifest, "../../..") + "/";
export const j = r("jiti").createJiti(import.meta.url, {
  alias: {
    "@earendil-works/pi-coding-agent":
      base + "@earendil-works/pi-coding-agent/dist/config.js",
    "@earendil-works/pi-tui": base + "@earendil-works/pi-tui/dist/index.js",
    typebox: base + "typebox/build/index.mjs",
  },
});

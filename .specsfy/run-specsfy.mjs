#!/usr/bin/env node
/**
 * Executa o CLI oficial `specsfy` garantindo que `SPECSFY_SPECIALISTS_CATALOG`
 * aponte sempre para o catálogo mobile local (`.agents/skills/catalog.json`).
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

const root = process.cwd();
const localCatalog = join(root, ".agents", "skills", "catalog.json");
const fallbackCatalog = join(root, ".specsfy", "catalog.json");
const catalog = existsSync(localCatalog) ? localCatalog : fallbackCatalog;

const env = {
  ...process.env,
  ...(existsSync(catalog) ? { SPECSFY_SPECIALISTS_CATALOG: resolve(catalog) } : {}),
};

const args = process.argv.slice(2);
const result = spawnSync("specsfy", args, {
  cwd: root,
  env,
  stdio: "inherit",
  shell: process.platform === "win32",
});

process.exitCode = result.status ?? 0;

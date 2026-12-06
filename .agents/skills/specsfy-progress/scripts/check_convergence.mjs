#!/usr/bin/env node
/**
 * Verifica convergência Código <-> Spec (somente leitura):
 * compara arquivos de código modificados no workspace Git com os arquivos declarados
 * em tarefas [CODE]/[TEST] ou blocos `specsfy:evidence` das specs ativas.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const root = resolve(args.find((arg) => !arg.startsWith("--")) ?? process.cwd());
const asJson = args.includes("--json");

const CODE_EXTENSIONS = /\.(?:kt|kts|swift|dart|ts|tsx|js|jsx|vue|sql|sq|sqm)$/i;
const SPEC_FOLDERS = ["draft", "defined", "planned", "in-progress", "review", "completed"];

async function collectTrackedSpecFiles() {
  const tracked = new Set();
  const specs = [];
  for (const folder of SPEC_FOLDERS) {
    const dir = join(root, "specs", folder);
    if (!existsSync(dir)) continue;
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const specPath = join(dir, entry.name, "spec.md");
      if (!existsSync(specPath)) continue;
      specs.push({ folder, slug: entry.name });
      const text = await readFile(specPath, "utf8");
      for (const match of text.matchAll(/<!--\s*specsfy:evidence\s+(\{.*?\})\s*-->/gm)) {
        try {
          const item = JSON.parse(match[1]);
          for (const f of item.files ?? []) tracked.add(String(f).replaceAll("\\", "/"));
        } catch {}
      }
      for (const line of text.split(/\r?\n/)) {
        if (!/^\s*-\s+\[[ xX]\]\s+T\d{3,}/.test(line)) continue;
        for (const m of line.matchAll(/\b(?:[a-zA-Z0-9_.-]+\/)+[a-zA-Z0-9_.-]+\.[a-zA-Z0-9]+\b/g)) {
          tracked.add(m[0].replaceAll("\\", "/"));
        }
      }
    }
  }
  return { tracked, specs };
}

const gitStatus = spawnSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" });
const modifiedCode = [];
if (gitStatus.status === 0) {
  for (const line of gitStatus.stdout.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const file = line.slice(3).trim().replace(/^"(.*)"$/, "$1").replaceAll("\\", "/");
    if (file.startsWith(".agents/") || file.startsWith(".specsfy/") || file.startsWith("specs/") || file.startsWith("docs/")) continue;
    if (CODE_EXTENSIONS.test(file)) modifiedCode.push(file);
  }
}

const { tracked, specs } = await collectTrackedSpecFiles();
const untrackedBySpec = modifiedCode.filter((file) => !tracked.has(file));

const payload = {
  root,
  specs_count: specs.length,
  modified_code_files: modifiedCode.length,
  tracked_by_specs: tracked.size,
  drift_files: untrackedBySpec,
  status: untrackedBySpec.length === 0 ? "CONVERGENT" : "DRIFT_DETECTED",
};

if (asJson) {
  console.log(JSON.stringify(payload, null, 2));
} else {
  console.log(`Convergência Código <-> Spec: ${payload.status}`);
  console.log(`Specs analisadas: ${payload.specs_count} | Código modificado no Git: ${payload.modified_code_files}`);
  if (untrackedBySpec.length) {
    console.log("Arquivos de código alterados fora de qualquer spec registrada:");
    for (const f of untrackedBySpec) console.log(`  - ${f}`);
  } else {
    console.log("Nenhum drift detectado.");
  }
}

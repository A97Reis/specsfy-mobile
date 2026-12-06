#!/usr/bin/env node
/**
 * Diagnóstico de ambiente Mobile para projetos Specsfy.
 * Detecta as plataformas presentes no projeto e verifica as ferramentas locais necessárias.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const project = resolve(args.includes("--project") ? args[args.indexOf("--project") + 1] : process.cwd());
const asJson = args.includes("--json");

function probe(cmd, cmdArgs) {
  const res = spawnSync(cmd, cmdArgs, { cwd: project, encoding: "utf8", shell: process.platform === "win32" });
  return {
    ok: res.status === 0,
    output: (res.stdout || res.stderr || "").trim().split(/\r?\n/)[0] || "",
  };
}

async function readText(rel) {
  const full = join(project, rel);
  if (!existsSync(full)) return "";
  try { return await readFile(full, "utf8"); } catch { return ""; }
}

const has = (rel) => existsSync(join(project, rel));
const pkgText = await readText("package.json");
let pkgDeps = {};
try {
  const parsed = JSON.parse(pkgText || "{}");
  pkgDeps = { ...(parsed.dependencies ?? {}), ...(parsed.devDependencies ?? {}) };
} catch {}

const isAndroid = has("build.gradle.kts") || has("app/build.gradle.kts") || has("build.gradle") || has("app/build.gradle") || has("composeApp/build.gradle.kts");
const isIos = has("Package.swift") || has("Podfile") || has("ios/Podfile") || has("iosApp/iosApp/Info.plist") || has("ios/Runner/Info.plist") || has("Info.plist");
const isFlutter = has("pubspec.yaml");
const isReactNative = "react-native" in pkgDeps || "expo" in pkgDeps;
const isIonic = "@ionic/core" in pkgDeps || "@ionic/react" in pkgDeps || "@ionic/angular" in pkgDeps || "@ionic/vue" in pkgDeps || has("capacitor.config.ts") || has("capacitor.config.json");
const isSupabase = has("supabase/config.toml") || "@supabase/supabase-js" in pkgDeps || (await readText("pubspec.yaml")).includes("supabase_flutter");

const detected = [];
if (isAndroid) detected.push("android");
if (isIos) detected.push("ios");
if (isFlutter) detected.push("flutter");
if (isReactNative) detected.push("react-native");
if (isIonic) detected.push("ionic");
if (isSupabase) detected.push("supabase");

const checks = [];
const checkCmd = (platform, name, cmd, cmdArgs, required = true) => {
  const res = probe(cmd, cmdArgs);
  checks.push({ platform, name, command: `${cmd} ${cmdArgs.join(" ")}`, ok: res.ok, required, detail: res.output || (res.ok ? "disponível" : "não encontrado") });
};

// Base Specsfy
checkCmd("base", "Node.js", "node", ["-v"], true);
checkCmd("base", "Git", "git", ["--version"], true);

if (isAndroid) {
  checkCmd("android", "Java JDK", "java", ["-version"], true);
  checkCmd("android", "ADB (Android SDK)", "adb", ["version"], false);
  const hasGradlew = has("gradlew") || has("gradlew.bat");
  checks.push({
    platform: "android",
    name: "Gradle Wrapper",
    command: "./gradlew",
    ok: hasGradlew,
    required: true,
    detail: hasGradlew ? "gradlew presente na raiz" : "gradlew não encontrado na raiz",
  });
}

if (isFlutter) {
  checkCmd("flutter", "Flutter SDK", "flutter", ["--version"], true);
}

if (isIos) {
  if (process.platform === "darwin") {
    checkCmd("ios", "Xcodebuild", "xcodebuild", ["-version"], true);
    checkCmd("ios", "Swift CLI", "swift", ["--version"], false);
  } else {
    checks.push({
      platform: "ios",
      name: "Ambiente macOS/Xcode",
      command: "xcodebuild",
      ok: false,
      required: false,
      detail: "Build nativo iOS requer macOS; edição de código/specs funciona normalmente no Windows/Linux.",
    });
  }
}

if (isReactNative || isIonic) {
  checkCmd("js-mobile", "npm", "npm", ["-v"], true);
  if ("expo" in pkgDeps) checkCmd("react-native", "Expo CLI", "npx", ["expo", "--version"], false);
  if (isIonic) checkCmd("ionic", "Capacitor CLI", "npx", ["cap", "--version"], false);
}

if (isSupabase) {
  checkCmd("supabase", "Supabase CLI", "supabase", ["--version"], false);
}

const missingRequired = checks.filter((c) => c.required && !c.ok);
const status = missingRequired.length === 0 ? "READY" : "MISSING_REQUIRED";

if (asJson) {
  console.log(JSON.stringify({ project, detected, status, checks }, null, 2));
} else {
  console.log(`Specsfy Mobile Doctor — ${project}`);
  console.log(`Plataformas detectadas: ${detected.length ? detected.join(", ") : "nenhuma (projeto vazio/inicial)"}`);
  for (const item of checks) {
    const icon = item.ok ? "✓" : item.required ? "✗" : "!";
    console.log(`  [${icon}] (${item.platform}) ${item.name}: ${item.detail}`);
  }
  console.log(`STATUS: ${status}`);
}

process.exitCode = missingRequired.length === 0 ? 0 : 1;

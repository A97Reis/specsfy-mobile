#!/usr/bin/env node
/**
 * Validador de contraste WCAG 2.2 AA, alvos de toque e gerador multi-stack de Design Tokens Mobile.
 * Uso:
 *   node design_tokens.mjs check --project <raiz> [--tokens <caminho>] [--json]
 *   node design_tokens.mjs generate --project <raiz> --stack <auto|android|ios|flutter|react-native|ionic|kmp|cmp|all> [--out <dir>] [--force]
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

const REQUIRED_COLOR_KEYS = [
  "primary", "onPrimary", "primaryContainer", "onPrimaryContainer",
  "secondary", "onSecondary", "background", "onBackground",
  "surface", "onSurface", "surfaceVariant", "onSurfaceVariant",
  "outline", "error", "onError"
];

const SUPPORTED_STACKS = ["android", "ios", "flutter", "react-native", "ionic", "kmp", "cmp"];

function argValue(args, flag) {
  const idx = args.indexOf(flag);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : null;
}

function parseHex(hex) {
  if (typeof hex !== "string") return null;
  const match = hex.trim().match(/^#([0-9a-fA-F]{6})$/);
  if (!match) return null;
  const n = parseInt(match[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, hex: `#${match[1].toUpperCase()}` };
}

function channelLuminance(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(rgb) {
  return 0.2126 * channelLuminance(rgb.r) + 0.7152 * channelLuminance(rgb.g) + 0.0722 * channelLuminance(rgb.b);
}

function contrastRatio(fgHex, bgHex) {
  const fg = parseHex(fgHex);
  const bg = parseHex(bgHex);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function validateTokens(tokens) {
  const errors = [];
  const results = [];

  for (const mode of ["light", "dark"]) {
    const palette = tokens?.[mode];
    if (!palette || typeof palette !== "object") {
      errors.push(`Paleta "${mode}" ausente ou inválida.`);
      continue;
    }
    for (const key of REQUIRED_COLOR_KEYS) {
      if (!parseHex(palette[key])) {
        errors.push(`${mode}.${key}: cor ausente ou hex inválido (esperado #RRGGBB, recebido "${palette[key] ?? ""}").`);
      }
    }
  }

  const pairs = Array.isArray(tokens?.contrastPairs) ? tokens.contrastPairs : [];
  if (pairs.length === 0) {
    errors.push("contrastPairs: nenhum par de contraste definido para validação.");
  }

  for (const mode of ["light", "dark"]) {
    const palette = tokens?.[mode];
    if (!palette) continue;
    for (const pair of pairs) {
      const fgHex = palette[pair.fg];
      const bgHex = palette[pair.bg];
      const minRatio = Number(pair.minRatio ?? 4.5);
      const ratio = contrastRatio(fgHex, bgHex);
      if (ratio === null) {
        errors.push(`${mode} (${pair.fg} sobre ${pair.bg}): hex inválido para cálculo de contraste.`);
        continue;
      }
      const rounded = Number(ratio.toFixed(2));
      const passed = ratio >= minRatio;
      results.push({ mode, fg: pair.fg, bg: pair.bg, fgHex, bgHex, ratio: rounded, minRatio, passed, role: pair.role ?? "" });
      if (!passed) {
        errors.push(`${mode}: ${pair.fg} (${fgHex}) sobre ${pair.bg} (${bgHex}) tem contraste ${rounded}:1, abaixo do mínimo ${minRatio}:1.`);
      }
    }
  }

  const touch = tokens?.touchTargets ?? {};
  if (Number(touch.androidMinDp ?? 0) < 48) {
    errors.push(`touchTargets.androidMinDp (${touch.androidMinDp ?? "ausente"}) deve ser >= 48 dp.`);
  }
  if (Number(touch.iosMinPt ?? 0) < 44) {
    errors.push(`touchTargets.iosMinPt (${touch.iosMinPt ?? "ausente"}) deve ser >= 44 pt.`);
  }
  if (Number(touch.minGapDp ?? 0) < 8) {
    errors.push(`touchTargets.minGapDp (${touch.minGapDp ?? "ausente"}) deve ser >= 8 dp.`);
  }

  const spacing = tokens?.spacing ?? {};
  for (const [k, v] of Object.entries(spacing)) {
    if (typeof v !== "number" || v <= 0 || v % 4 !== 0) {
      errors.push(`spacing.${k} (${v}) deve ser múltiplo positivo de 4.`);
    }
  }

  return { passed: errors.length === 0, errors, contrastChecks: results };
}

async function detectStacks(project) {
  const detected = new Set();
  const has = (rel) => existsSync(join(project, rel));

  if (has("pubspec.yaml")) detected.add("flutter");
  if (has("Package.swift") || has("Podfile") || has("Info.plist")) detected.add("ios");
  if (has("ionic.config.json") || has("capacitor.config.ts") || has("capacitor.config.json")) detected.add("ionic");

  const gradleFiles = ["build.gradle.kts", "build.gradle", "app/build.gradle.kts", "app/build.gradle"];
  let hasComposeMpp = false;
  let hasKmp = false;
  let hasAndroid = has("AndroidManifest.xml") || has("app/src/main/AndroidManifest.xml");

  for (const gf of gradleFiles) {
    if (!has(gf)) continue;
    const content = await readFile(join(project, gf), "utf8");
    if (content.includes("org.jetbrains.compose")) hasComposeMpp = true;
    if (content.includes("org.jetbrains.kotlin.multiplatform") || content.includes("kotlin(\"multiplatform\")")) hasKmp = true;
    if (content.includes("com.android.application")) hasAndroid = true;
  }

  if (hasComposeMpp) detected.add("cmp");
  else if (hasKmp) detected.add("kmp");
  if (hasAndroid && !hasComposeMpp) detected.add("android");

  if (has("package.json")) {
    try {
      const pkg = JSON.parse(await readFile(join(project, "package.json"), "utf8"));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      if (deps["react-native"] || deps["expo"]) detected.add("react-native");
      if (deps["@ionic/core"] || deps["@ionic/react"] || deps["@ionic/angular"] || deps["@ionic/vue"]) detected.add("ionic");
    } catch { /* ignore malformed package.json */ }
  }

  return [...detected];
}

const argbHex = (hex) => `0xFF${hex.replace("#", "").toUpperCase()}`;

function renderComposeKotlin(tokens, packageName, multiplatform) {
  const mapPalette = (name, p) => [
    `val ${name}ColorScheme = ${name === "Light" ? "lightColorScheme" : "darkColorScheme"}(`,
    `    primary = Color(${argbHex(p.primary)}),`,
    `    onPrimary = Color(${argbHex(p.onPrimary)}),`,
    `    primaryContainer = Color(${argbHex(p.primaryContainer)}),`,
    `    onPrimaryContainer = Color(${argbHex(p.onPrimaryContainer)}),`,
    `    secondary = Color(${argbHex(p.secondary)}),`,
    `    onSecondary = Color(${argbHex(p.onSecondary)}),`,
    `    background = Color(${argbHex(p.background)}),`,
    `    onBackground = Color(${argbHex(p.onBackground)}),`,
    `    surface = Color(${argbHex(p.surface)}),`,
    `    onSurface = Color(${argbHex(p.onSurface)}),`,
    `    surfaceVariant = Color(${argbHex(p.surfaceVariant)}),`,
    `    onSurfaceVariant = Color(${argbHex(p.onSurfaceVariant)}),`,
    `    outline = Color(${argbHex(p.outline)}),`,
    `    error = Color(${argbHex(p.error)}),`,
    `    onError = Color(${argbHex(p.onError)})`,
    `)`
  ].join("\n");

  const spacingProps = Object.entries(tokens.spacing).map(([k, v]) => `    val ${k} = ${v}.dp`).join("\n");
  const radiiProps = Object.entries(tokens.radii).map(([k, v]) => `    val ${k} = ${v}.dp`).join("\n");

  return [
    `// Gerado automaticamente a partir de .specsfy/design-tokens.json (${multiplatform ? "Compose Multiplatform" : "Android Jetpack Compose"})`,
    `package ${packageName}`,
    ``,
    `import androidx.compose.material3.darkColorScheme`,
    `import androidx.compose.material3.lightColorScheme`,
    `import androidx.compose.ui.graphics.Color`,
    `import androidx.compose.ui.unit.dp`,
    `import androidx.compose.ui.unit.sp`,
    ``,
    mapPalette("Light", tokens.light),
    ``,
    mapPalette("Dark", tokens.dark),
    ``,
    `object AppSpacing {`,
    spacingProps,
    `}`,
    ``,
    `object AppRadii {`,
    radiiProps,
    `}`,
    ``,
    `object AppTouchTargets {`,
    `    val minSize = ${tokens.touchTargets.androidMinDp}.dp`,
    `    val minGap = ${tokens.touchTargets.minGapDp}.dp`,
    `}`,
    ``,
    `object AppTypeScale {`,
    ...Object.entries(tokens.typography).map(([k, v]) => `    val ${k} = ${v}.sp`),
    `}`,
    ``
  ].join("\n");
}

function renderKmpKotlin(tokens, packageName) {
  const mapPalette = (name, p) => [
    `object ${name}Palette {`,
    ...Object.entries(p).map(([k, v]) => `    const val ${k}: Long = ${argbHex(v)}`),
    `}`
  ].join("\n");

  return [
    `// Gerado automaticamente a partir de .specsfy/design-tokens.json (Kotlin Multiplatform commonMain)`,
    `package ${packageName}`,
    ``,
    mapPalette("Light", tokens.light),
    ``,
    mapPalette("Dark", tokens.dark),
    ``,
    `object AppSpacingDp {`,
    ...Object.entries(tokens.spacing).map(([k, v]) => `    const val ${k}: Int = ${v}`),
    `}`,
    ``,
    `object AppTouchTargets {`,
    `    const val androidMinDp: Int = ${tokens.touchTargets.androidMinDp}`,
    `    const val iosMinPt: Int = ${tokens.touchTargets.iosMinPt}`,
    `    const val minGapDp: Int = ${tokens.touchTargets.minGapDp}`,
    `}`,
    ``
  ].join("\n");
}

function renderSwift(tokens) {
  const colorEntries = Object.keys(tokens.light).map((k) => {
    const l = tokens.light[k];
    const d = tokens.dark[k];
    return `    static let ${k} = Color(lightHex: "${l}", darkHex: "${d}")`;
  }).join("\n");

  return [
    `// Gerado automaticamente a partir de .specsfy/design-tokens.json (SwiftUI / iOS)`,
    `import SwiftUI`,
    ``,
    `enum AppColors {`,
    colorEntries,
    `}`,
    ``,
    `enum AppSpacing {`,
    ...Object.entries(tokens.spacing).map(([k, v]) => `    static let ${k}: CGFloat = ${v}`),
    `}`,
    ``,
    `enum AppRadii {`,
    ...Object.entries(tokens.radii).map(([k, v]) => `    static let ${k}: CGFloat = ${v}`),
    `}`,
    ``,
    `enum AppTouchTargets {`,
    `    static let minSize: CGFloat = ${tokens.touchTargets.iosMinPt}`,
    `    static let minGap: CGFloat = ${tokens.touchTargets.minGapDp}`,
    `}`,
    ``,
    `private extension Color {`,
    `    init(lightHex: String, darkHex: String) {`,
    `        self.init(UIColor { traits in`,
    `            UIColor(hex: traits.userInterfaceStyle == .dark ? darkHex : lightHex)`,
    `        })`,
    `    }`,
    `}`,
    ``,
    `private extension UIColor {`,
    `    convenience init(hex: String) {`,
    `        let clean = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)`,
    `        var int: UInt64 = 0`,
    `        Scanner(string: clean).scanHexInt64(&int)`,
    `        let r = CGFloat((int >> 16) & 0xFF) / 255.0`,
    `        let g = CGFloat((int >> 8) & 0xFF) / 255.0`,
    `        let b = CGFloat(int & 0xFF) / 255.0`,
    `        self.init(red: r, green: g, blue: b, alpha: 1.0)`,
    `    }`,
    `}`,
    ``
  ].join("\n");
}

function renderFlutter(tokens) {
  const dartHex = (hex) => `Color(0xFF${hex.replace("#", "").toUpperCase()})`;
  const scheme = (brightness, p) => [
    `  static const ColorScheme ${brightness}Scheme = ColorScheme(`,
    `    brightness: Brightness.${brightness},`,
    `    primary: ${dartHex(p.primary)},`,
    `    onPrimary: ${dartHex(p.onPrimary)},`,
    `    primaryContainer: ${dartHex(p.primaryContainer)},`,
    `    onPrimaryContainer: ${dartHex(p.onPrimaryContainer)},`,
    `    secondary: ${dartHex(p.secondary)},`,
    `    onSecondary: ${dartHex(p.onSecondary)},`,
    `    surface: ${dartHex(p.surface)},`,
    `    onSurface: ${dartHex(p.onSurface)},`,
    `    surfaceContainerHighest: ${dartHex(p.surfaceVariant)},`,
    `    onSurfaceVariant: ${dartHex(p.onSurfaceVariant)},`,
    `    outline: ${dartHex(p.outline)},`,
    `    error: ${dartHex(p.error)},`,
    `    onError: ${dartHex(p.onError)},`,
    `  );`
  ].join("\n");

  return [
    `// Gerado automaticamente a partir de .specsfy/design-tokens.json (Flutter Material 3)`,
    `import 'package:flutter/material.dart';`,
    ``,
    `abstract final class AppColorSchemes {`,
    scheme("light", tokens.light),
    ``,
    scheme("dark", tokens.dark),
    `}`,
    ``,
    `abstract final class AppSpacing {`,
    ...Object.entries(tokens.spacing).map(([k, v]) => `  static const double ${k} = ${v}.0;`),
    `}`,
    ``,
    `abstract final class AppRadii {`,
    ...Object.entries(tokens.radii).map(([k, v]) => `  static const double ${k} = ${v}.0;`),
    `}`,
    ``,
    `abstract final class AppTouchTargets {`,
    `  static const double androidMinDp = ${tokens.touchTargets.androidMinDp}.0;`,
    `  static const double iosMinPt = ${tokens.touchTargets.iosMinPt}.0;`,
    `  static const double minGap = ${tokens.touchTargets.minGapDp}.0;`,
    `}`,
    ``
  ].join("\n");
}

function renderReactNative(tokens) {
  return [
    `// Gerado automaticamente a partir de .specsfy/design-tokens.json (React Native / Expo)`,
    `export const lightColors = ${JSON.stringify(tokens.light, null, 2)} as const;`,
    ``,
    `export const darkColors = ${JSON.stringify(tokens.dark, null, 2)} as const;`,
    ``,
    `export const spacing = ${JSON.stringify(tokens.spacing, null, 2)} as const;`,
    ``,
    `export const radii = ${JSON.stringify(tokens.radii, null, 2)} as const;`,
    ``,
    `export const touchTargets = ${JSON.stringify(tokens.touchTargets, null, 2)} as const;`,
    ``,
    `export const typography = ${JSON.stringify(tokens.typography, null, 2)} as const;`,
    ``,
    `export type AppColorPalette = typeof lightColors;`,
    ``
  ].join("\n");
}

function renderIonicCss(tokens) {
  const vars = (p) => Object.entries(p).map(([k, v]) => `  --app-color-${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${v};`).join("\n");
  return [
    `/* Gerado automaticamente a partir de .specsfy/design-tokens.json (Ionic / Capacitor) */`,
    `:root {`,
    vars(tokens.light),
    `  --ion-color-primary: var(--app-color-primary);`,
    `  --ion-color-primary-contrast: var(--app-color-on-primary);`,
    `  --ion-color-secondary: var(--app-color-secondary);`,
    `  --ion-color-secondary-contrast: var(--app-color-on-secondary);`,
    `  --ion-background-color: var(--app-color-background);`,
    `  --ion-text-color: var(--app-color-on-background);`,
    ...Object.entries(tokens.spacing).map(([k, v]) => `  --app-space-${k}: ${v}px;`),
    `  --app-touch-min-android: ${tokens.touchTargets.androidMinDp}px;`,
    `  --app-touch-min-ios: ${tokens.touchTargets.iosMinPt}px;`,
    `}`,
    ``,
    `.ion-palette-dark {`,
    vars(tokens.dark),
    `}`,
    ``,
    `@media (prefers-color-scheme: dark) {`,
    `  :root {`,
    vars(tokens.dark).replace(/^/gm, "  "),
    `  }`,
    `}`,
    ``
  ].join("\n");
}

function filesForStack(stack, tokens) {
  switch (stack) {
    case "android":
      return [{ path: "android/DesignTokens.kt", content: renderComposeKotlin(tokens, "com.app.designsystem", false) }];
    case "cmp":
      return [{ path: "cmp/DesignTokens.kt", content: renderComposeKotlin(tokens, "com.app.designsystem", true) }];
    case "kmp":
      return [{ path: "kmp/DesignTokens.kt", content: renderKmpKotlin(tokens, "com.app.designsystem") }];
    case "ios":
      return [{ path: "ios/AppDesignTokens.swift", content: renderSwift(tokens) }];
    case "flutter":
      return [{ path: "flutter/app_design_tokens.dart", content: renderFlutter(tokens) }];
    case "react-native":
      return [{ path: "react-native/designTokens.ts", content: renderReactNative(tokens) }];
    case "ionic":
      return [
        { path: "ionic/design-tokens.css", content: renderIonicCss(tokens) },
        { path: "ionic/designTokens.ts", content: renderReactNative(tokens) }
      ];
    default:
      return [];
  }
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];
  const project = resolve(argValue(args, "--project") ?? process.cwd());
  const tokensPath = resolve(argValue(args, "--tokens") ?? join(project, ".specsfy", "design-tokens.json"));
  const jsonFlag = args.includes("--json");
  const forceFlag = args.includes("--force");

  if (!["check", "generate"].includes(cmd)) {
    console.error("Uso: node design_tokens.mjs <check|generate> --project <raiz> [--tokens <path>] [--stack <auto|...>] [--out <dir>] [--force] [--json]");
    process.exit(2);
  }

  if (!existsSync(tokensPath)) {
    console.error(`ERRO: arquivo de tokens não encontrado em ${tokensPath}`);
    process.exit(1);
  }

  const tokens = JSON.parse(await readFile(tokensPath, "utf8"));
  const report = validateTokens(tokens);

  if (cmd === "check") {
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2));
    } else if (report.passed) {
      console.log(`Design Tokens OK: ${report.contrastChecks.length} pares Light/Dark aprovados em WCAG 2.2 AA e alvos de toque válidos.`);
    } else {
      console.error("Design Tokens FALHOU:");
      for (const err of report.errors) console.error(`- ${err}`);
    }
    process.exit(report.passed ? 0 : 1);
  }

  if (!report.passed) {
    console.error("Geração abortada: corrija as falhas de contraste/tokens antes de gerar código:");
    for (const err of report.errors) console.error(`- ${err}`);
    process.exit(1);
  }

  const stackArg = argValue(args, "--stack") ?? "auto";
  let stacks = [];
  if (stackArg === "all") stacks = [...SUPPORTED_STACKS];
  else if (stackArg === "auto") stacks = await detectStacks(project);
  else stacks = stackArg.split(",").map((s) => s.trim()).filter((s) => SUPPORTED_STACKS.includes(s));

  if (stacks.length === 0) {
    console.error(`Nenhuma stack mobile suportada detectada ou informada. Use --stack <${SUPPORTED_STACKS.join("|")}|all>.`);
    process.exit(1);
  }

  const outDir = resolve(argValue(args, "--out") ?? join(project, ".specsfy", "generated-tokens"));
  const written = [];
  for (const stack of stacks) {
    for (const file of filesForStack(stack, tokens)) {
      const dest = join(outDir, file.path);
      if (existsSync(dest) && !forceFlag) continue;
      await mkdir(dirname(dest), { recursive: true });
      await writeFile(dest, file.content, "utf8");
      written.push(dest);
    }
  }

  if (jsonFlag) {
    console.log(JSON.stringify({ stacks, outDir, written }, null, 2));
  } else {
    console.log(`Tokens gerados para [${stacks.join(", ")}] em ${outDir} (${written.length} arquivo(s) gravado(s)).`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

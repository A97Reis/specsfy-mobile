#!/usr/bin/env node
/**
 * Auditoria cruzada de consistência (somente leitura) entre:
 * spec.md <-> .specsfy/RULES.md <-> .specsfy/DATABASE.md <-> INTERFACE.md <-> .specsfy/SPECKIT.md
 */

import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

const args = process.argv.slice(2);
const input = args.find((arg) => !arg.startsWith("--"));
const asJson = args.includes("--json");

if (!input || !existsSync(input)) {
  console.error(`ERRO: Arquivo de spec não encontrado: ${input ?? ""}`);
  process.exitCode = 2;
} else {
  const specPath = resolve(input);
  const root = (() => {
    let cursor = dirname(specPath);
    while (dirname(cursor) !== cursor) {
      if (existsSync(join(cursor, ".specsfy")) || existsSync(join(cursor, ".git"))) return cursor;
      cursor = dirname(cursor);
    }
    return process.cwd();
  })();

  const readOpt = async (rel) => {
    const p = join(root, rel);
    return existsSync(p) ? readFile(p, "utf8") : "";
  };

  const specText = await readFile(specPath, "utf8");
  const rulesText = await readOpt(".specsfy/RULES.md");
  const dbText = await readOpt(".specsfy/DATABASE.md");
  const interfaceText = await readOpt("INTERFACE.md");
  const speckitText = await readOpt(".specsfy/SPECKIT.md");

  const status = specText.match(/^\|\s*Status\s*\|\s*(.+?)\s*\|/im)?.[1]?.trim() ?? "Draft";
  const hasInterface = /^\|\s*Interface para pessoas\s*\|\s*Sim\b/im.test(specText);
  const findings = [];

  // 1. Verificar se RULES.md existe e não está vazio
  if (!rulesText.trim()) {
    findings.push({ severity: "warning", area: "rules", message: ".specsfy/RULES.md ausente ou vazio; execute $specsfy-setup antes de aprovar." });
  }

  // 2. Verificar se há indicação de persistência/banco na spec sem DATABASE.md ou sem [MIGRATION]
  const mentionsPersistence = /\b(?:tabela|schema|migration|room|sqldelight|drift|swiftdata|supabase|postgres|sqlite)\b/i.test(specText);
  const mentionsSchemaChange = /(?:criar|alterar|adicionar|remover|renomear)\s+(?:a\s+)?(?:tabela|coluna|schema|entidade\s+room|model\s+swiftdata)/i.test(specText);
  if (mentionsPersistence && !dbText.trim()) {
    findings.push({ severity: "error", area: "database", message: "A spec referencia persistência/banco, mas .specsfy/DATABASE.md não existe." });
  }
  if (mentionsSchemaChange && ["Planned", "Implementing", "Reviewing", "Complete"].includes(status) && !specText.includes("[MIGRATION]")) {
    findings.push({ severity: "error", area: "database", message: "A spec prevê alteração estrutural de banco, mas a Seção 14 não possui tarefa [MIGRATION]." });
  }

  // 3. Verificar alinhamento de interface com INTERFACE.md
  if (hasInterface) {
    if (!interfaceText.trim()) {
      findings.push({ severity: "warning", area: "interface", message: "Interface para pessoas: Sim, mas INTERFACE.md ainda não existe na raiz." });
    } else {
      const telasSection = specText.match(/^####\s+Telas e responsabilidades\s*$([\s\S]*?)(?=^####|^###)/im)?.[1] ?? "";
      const hasOffline = /offline/i.test(specText);
      const hasLoading = /loading|shimmer|skeleton/i.test(specText);
      const hasEmpty = /empty|vazio/i.test(specText);
      const hasError = /erro|error|retry/i.test(specText);
      if (telasSection.trim() && (!hasLoading || !hasEmpty || !hasError || !hasOffline)) {
        findings.push({
          severity: "warning",
          area: "interface",
          message: `Estados mobile incompletos na spec (esperado: Loading=${hasLoading}, Empty=${hasEmpty}, Error=${hasError}, Offline=${hasOffline}).`,
        });
      }
    }
  }

  // 4. Verificar convivência com GitHub Spec Kit quando ativo
  if (speckitText.trim()) {
    const constitutionExists = existsSync(join(root, ".specify", "memory", "constitution.md"));
    if (constitutionExists && !specText.toLowerCase().includes("constitution") && !specText.toLowerCase().includes("constituição") && !specText.toLowerCase().includes("pr-")) {
      findings.push({
        severity: "info",
        area: "spec-kit",
        message: "Projeto possui .specify/memory/constitution.md; confirme que os princípios PR-NNN na Seção 4 respeitam a constituição.",
      });
    }
  }

  // 5. Verificar marcadores pendentes em specs já promovidas
  if (status !== "Draft") {
    const unresolved = specText.match(/\b(?:TODO|TBD|FIXME|A definir|Pendente)\b/gi);
    if (unresolved && unresolved.length > 0) {
      findings.push({
        severity: "error",
        area: "completeness",
        message: `Spec com Status=${status} ainda contém marcadores em aberto: ${[...new Set(unresolved)].join(", ")}.`,
      });
    }
  }

  const errors = findings.filter((f) => f.severity === "error");
  const result = {
    spec: specPath,
    status,
    result: errors.length ? "failed" : "passed",
    findings,
  };

  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`Consistência cruzada: ${result.result.toUpperCase()} (${findings.length} achados)`);
    for (const f of findings) {
      console.log(`- [${f.severity.toUpperCase()}] (${f.area}) ${f.message}`);
    }
  }

  process.exitCode = errors.length ? 1 : 0;
}

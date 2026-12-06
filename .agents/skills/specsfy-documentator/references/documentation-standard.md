# Padrão da documentação técnica

- Fonte: objetivo de documentação do framework Specsfy.
- Observado em: 2026-07-27.
- Adaptação: topologia determinística para projetos mobile (Android, iOS, Flutter, React Native, Ionic, KMP, CMP) e Supabase, sem substituir fontes executáveis ou conteúdo humano.

## Topologia

| Arquivo | Responsabilidade |
| --- | --- |
| `docs/README.md` | portal, escopo e ordem de leitura |
| `docs/architecture.md` | limites, componentes, dependências e UML |
| `docs/application.md` | módulos e implementações existentes |
| `docs/database.md` | fontes, entidades, campos, relações e ER |
| `docs/flows.md` | rotas, jornadas e sequências |
| `docs/testing.md` | runners, comandos, inventário e resumo |
| `docs/frontend.md` | telas mobile, fluxos de navegação, componentes e estados |
| `docs/packages.md` | SDKs, frameworks e dependências mobile |
| `docs/integrations.md` | serviços externos (Supabase, Firebase) e configuração segura |
| `docs/decisions.md` | decisões explícitas e proveniência |
| `.specsfy/PACKAGES.md` | inventário Gradle, SPM/CocoaPods, Pub e npm com versão, finalidade e fonte |

## Regras

- Usar caminhos relativos ao projeto como evidência.
- Usar Mermaid válido dentro de blocos `mermaid`.
- Distinguir observado, inferido e não identificado.
- Preservar texto fora dos marcadores gerados.
- Não publicar valores de ambiente, credenciais ou conteúdo de produção.
- Inventariar dependências diretas e transitivas observadas em todos os
  `gradle/libs.versions.toml`, `build.gradle.kts`, `Package.swift`, `Podfile.lock`, `pubspec.yaml`, `pubspec.lock`, `package.json` e `package-lock.json` do
  projeto, exceto árvores geradas como `node_modules/`, `.gradle/`, `Pods/` e `build/`.
- Usar descrições locais; quando ausentes, registrar a lacuna sem inventar a
  finalidade.
- Gerar a mesma saída para a mesma entrada.

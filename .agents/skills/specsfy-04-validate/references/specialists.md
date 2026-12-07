# Especialistas mobile para validação

Selecione pela superfície de risco da entrega mobile:

- **dados, RLS e sincronização offline**: `specsfy-specialist-supabase`,
  `specsfy-specialist-firebase` ou `specsfy-specialist-mobile-persistence`;
- **segurança e performance mobile (transversais padrão)**:
  `specsfy-specialist-mobile-security` e `specsfy-specialist-mobile-performance`
  em toda entrega que envolva UI/listas, rede/API, persistência, autenticação,
  permissões ou dados do usuário (dispensável apenas em ajustes triviais de
  texto ou estilo estático);
- **arquitetura e domínio**: `specsfy-specialist-software-architecture` ou
  `specsfy-specialist-domain-modeling`;
- **experiência e acessibilidade mobile**: `specsfy-specialist-design-system`,
  `specsfy-specialist-ui-design`, `specsfy-specialist-ux-design` e
  `specsfy-specialist-mobile-accessibility` (quando existir
  `.specsfy/design-tokens.json`, valide contraste Light/Dark e alvos de toque
  com `node .agents/skills/specsfy-specialist-design-system/scripts/design_tokens.mjs check --project <raiz>`);
- **release e versionamento**: `specsfy-specialist-mobile-deploy` e
  `specsfy-specialist-versioning`;
- **revisão independente**: `specsfy-specialist-code-review`.

Presença da skill não é evidência de gate; evidência vem de artefatos e comandos
reais do projeto consumidor.

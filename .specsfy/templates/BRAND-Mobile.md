# Marca e Microcopy Mobile: {{APP_NAME}}

> Modelo opcional. Copie para `BRAND.md` na raiz do aplicativo caso queira padronizar tom de voz, textos de interface, permissões, notificações Push e identidade nas lojas. O `$specsfy-mvp-milestone-interviewer` e as skills de UI/UX leem este arquivo automaticamente quando presente.

## 1. Identidade do Aplicativo e Lojas
- **Nome completo do app**: [Ex.: TarefaFácil]
- **Nome curto no Launcher (Home Screen)**: [Máx. ~12 caracteres para não truncar abaixo do ícone — Ex.: TarefaFácil]
- **Subtítulo / Proposta de valor (App Store / Google Play)**: [Frase curta de até 30–80 caracteres]
- **Público principal**: [Quem usa e em qual momento]

## 2. Tom de Voz e Microcopy Mobile
- **Personalidade da escrita**: [Ex.: direto, amigável, sem jargões técnicos]
- **Mensagens de erro e estado vazio (`EmptyState`)**: [Como orientar o usuário a resolver sem culpar quem usa]
- **Pedidos pré-permissão (Câmera, Localização, Notificações)**: [Explicação clara do benefício antes do diálogo nativo do SO]
- **Notificações Push (FCM / APNs)**: [Estilo de título/corpo e limite de frequência para não gerar desinstalação]
- **Restrições de linguagem**: [Termos, promessas ou expressões que nunca devem aparecer no app]

## 3. Identidade Visual e Tokens
- **Ícone do App**: [Conceito do Adaptive Icon (Android) e App Icon (iOS)]
- **Splash Screen**: [Cor de fundo e comportamento inicial alinhado ao tema Claro/Escuro]
- **Cores principais da marca** *(conectadas ao `.specsfy/design-tokens.json` e auditadas via `design_tokens.mjs check` para WCAG 2.2 AA)*:
  - Primária: `#1D4ED8`
  - Secundária: `#0F766E`
  - Superfície / Fundo Claro e Escuro: definidos em `.specsfy/design-tokens.json`

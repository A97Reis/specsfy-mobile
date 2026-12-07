# MVP do Aplicativo Mobile: {{APP_NAME}}

> **Status do MVP**: `preliminary` *(altere para `ready` quando os requisitos mínimos estiverem preenchidos)*
> Copie este modelo para `MVP.md` na raiz do seu aplicativo e preencha o que se aplica antes de rodar `$specsfy-mvp-milestone-interviewer`.

## 1. Visão Geral do Produto
- **Nome do aplicativo**: [Ex.: TarefaFácil]
- **Problema resolvido**: [Qual dor real do usuário no celular este app resolve?]
- **Público-alvo**: [Quem usa e em qual contexto — ex.: em campo sem internet, no transporte, no dia a dia]
- **Plataformas alvo no MVP**: [ ] Android · [ ] iOS · [ ] Ambos (Flutter / React Native / Ionic / KMP / CMP)

## 2. Requisitos de Desenvolvimento do MVP (Funcionalidades)

### Autenticação, Sessão & Compliance de Lojas
- [ ] Login / Cadastro com: [E-mail/Senha | Magic Link | Google | Sign in with Apple | Biometria (FaceID/Digital)]
- [ ] Fluxo obrigatório de **exclusão de conta** dentro do app (exigido pela Apple App Store e Google Play quando há criação de conta).
- [ ] **Monetização / Compras no App**: [Gratuito | Assinatura / IAP (`StoreKit 2` iOS / `Google Play Billing` Android / `RevenueCat`) — incluir Paywall e botão obrigatório **Restaurar Compras** quando houver IAP]

### Telas e Jornadas Principais
- [ ] **Tela Inicial / Lista Principal**: [O que lista? Suporta busca, filtros em `ModalBottomSheet` e `Pull-to-Refresh`?]
- [ ] **Tela de Detalhe**: [O que exibe e quais ações permite?]
- [ ] **Criação / Edição**: [Quais campos, validações e tipos de teclado?]
- [ ] **Configurações / Perfil**: [Tema Claro/Escuro, idioma, logout, excluir conta]

### Recursos Nativos, Offline e Backend
- **Funcionamento Offline**: [ ] Não precisa · [ ] Leitura em cache · [ ] Offline-First completo com sincronização (`Room`/`SQLDelight`/`Drift`/`SwiftData` -> `Supabase`)
- **Notificações Push (FCM / APNs)**: [ ] Não · [ ] Sim (descrever gatilhos e deep links)
- **Hardware / Permissões do SO**: [ ] Câmera · [ ] Localização · [ ] Galeria · [ ] Arquivos · [ ] Nenhuma
- **Backend**: [Supabase (Auth + Postgres + RLS + Storage + Realtime) | Firebase | API REST própria]

## 3. Critério de Saída do MVP (Milestone M01)
- Todas as telas principais funcionando nos estados `Loading`, `Empty`, `Error`, `Success` e `Offline`.
- Testes unitários/UI verdes em ambiente isolado (banco em memória) e revisão visual (`VISUAL`) aprovada.
- Build de homologação gerado para testes internos (`Internal Testing` / `TestFlight` / `Firebase App Distribution`).

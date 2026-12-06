# Checklist de Qualidade dos Requisitos Mobile

Use esta referência durante `$specsfy-04-validate` (Ato I) como "teste unitário dos requisitos" antes de aprovar `Definition Gate: Passed`, mantendo todos os registros exclusivamente dentro da própria `spec.md` (sem criar arquivos paralelos).

## 1. Resiliência e Rede Mobile
- [ ] A spec define o comportamento quando o aparelho está **Offline** ou em conexão instável (cache local, fila de retry ou mensagem amigável)?
- [ ] Requisições e operações pesadas têm timeout, cancelamento no ciclo de vida da tela e proteção contra duplo clique?

## 2. Interface, Dispositivo e Acessibilidade
- [ ] Quando `Interface para pessoas: Sim`, a Seção 10 especifica **todos os estados** (`Loading/Shimmer`, `Empty`, `Error`, `Success`, `Offline`, `Permission Denied`)?
- [ ] `SafeArea`/`WindowInsets` (Notch, Dynamic Island, barra de gestos e teclado `IME`) e `Dark Mode` estão previstos?
- [ ] Alvos de toque mínimos (`48dp` Android / `44pt` iOS), Dynamic Type / `sp` e rótulos para `TalkBack`/`VoiceOver` estão cobertos nos critérios ou NFRs?

## 3. Permissões, Segurança e Compliance de Lojas
- [ ] Se a feature usa hardware/SO (Câmera, GPS, Notificações Push, Biometria), há **justificativa contextual antes do prompt nativo** e fluxo alternativo se negada?
- [ ] Tokens/segredos usam armazenamento seguro por hardware (`Keychain` / `Keystore` / `SecureStore`), nunca texto claro?
- [ ] Se a spec cria fluxo de **cadastro de conta**, prevê também a opção de **exclusão de conta** e *Sign in with Apple* (caso tenha login social), exigidos pelas lojas?

## 4. Persistência e Dados Locais
- [ ] Alterações de schema local (`Room`, `SQLDelight`, `Drift`, `SwiftData`) ou remoto (`Supabase`) preveem migration não-destrutiva e testes em banco isolado em memória?

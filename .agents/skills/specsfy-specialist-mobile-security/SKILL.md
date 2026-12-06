---
name: specsfy-specialist-mobile-security
description: "Projetar, implementar e auditar segurança em aplicativos móveis (OWASP MASVS/MASTG) — armazenamento seguro (Keychain/Keystore), PKCE/Biometria, Certificate Pinning, ofuscação R8/ProGuard, Deep Links seguros e prevenção de vazamento de segredos. Use quando o app lidar com autenticação, dados sensíveis, pagamentos ou auditoria de segurança mobile; não use para regras RLS exclusivas do banco Postgres (`$specsfy-specialist-supabase`)."
---

# Segurança Mobile (OWASP MASVS)

## Quando usar

- Acionar quando a feature envolver armazenamento de tokens/credenciais no dispositivo, autenticação biométrica (`BiometricPrompt`, `LocalAuthentication`), fluxo OAuth2/PKCE, pagamentos, dados PII/LGPD, Deep Links / App Links / Universal Links ou configuração de rede/TLS.
- Acionar também antes de publicar builds de release para auditar ofuscação (R8/ProGuard), proteção contra backup indevido, flags de debug e exposição de chaves no binário.
- Não acionar para modelar policies RLS no Postgres remoto sem contexto do cliente mobile; usar `$specsfy-specialist-supabase` (ou combinar ambos na ponta a ponta).
- Combinar com `$specsfy-specialist-code-review` durante revisão de PRs que toquem autenticação, autorização ou criptografia.

## Fluxo

1. Mapear a superfície de ataque do aplicativo mobile: armazenamento local, transporte de rede, autenticação/sessão, interprocess communication (Intents/Deep Links/WebViews) e binário compilado.
2. Garantir armazenamento de segredos e tokens exclusivamente em hardware seguro (Android Keystore / EncryptedSharedPreferences / Tink, iOS Keychain com `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`, `expo-secure-store`, `flutter_secure_storage`).
3. Proteger o tráfego de rede exigindo HTTPS/TLS 1.2+ (`usesCleartextTraffic="false"` no Android e App Transport Security ativo no iOS) e aplicar Certificate Pinning quando o risco do domínio exigir (fintech/saúde).
4. Blindar pontos de entrada do SO: marcar `android:exported="false"` em componentes internos, validar esquemas/hosts e assinaturas (`assetlinks.json` / `apple-app-site-association`) em Deep Links, e desabilitar JavaScript/file access irrestrito em WebViews.
5. Proteger dados sensíveis na UI e no ciclo de vida: bloquear capturas de tela em telas críticas (`FLAG_SECURE` no Android / overlay de privacidade no iOS em `scenePhase == .inactive`), limpar campos sensíveis e ocultar segredos dos logs de produção.
6. Validar o binário de release com R8/ProGuard ativo (`isMinifyEnabled = true`), `android:allowBackup="false"` (ou regras explícitas em `data_extraction_rules.xml`), e auditar o pacote compilado contra strings/chaves vazadas.

## Padrões

- Usar exclusivamente OAuth 2.0 com **PKCE** (Authorization Code Flow) no mobile; nunca embutir `client_secret` ou `service_role` dentro do aplicativo.
- Exigir `CryptoObject` vinculado ao `BiometricPrompt` (Android) ou `SecAccessControl` no Keychain (iOS) para operações críticas (pagamentos, desbloqueio de cofre), evitando autenticação biométrica baseada apenas em callback booleano fácil de contornar em dispositivos com root/jailbreak.
- Desativar `allowBackup` para arquivos que contenham tokens ou configurar `fullBackupContent` / `dataExtractionRules` excluindo bancos locais e preferências sensíveis.
- Mascarar ou omitir PII, senhas, CPFs e tokens JWT em todos os logs (`Logcat`, `OSLog`, `Crashlytics`, `Sentry`).

## Antipadrões

- Armazenar JWTs, refresh tokens ou chaves AES em `SharedPreferences` comum, `UserDefaults`, `AsyncStorage`, `localStorage` ou arquivos JSON no armazenamento externo.
- Embutir chaves privadas de API, `service_role` do Supabase ou `firebase-adminsdk` no código-fonte, `BuildConfig`, `.env` empacotado no bundle (`EXPO_PUBLIC_*`) ou `strings.xml`.
- Confiar apenas em `TrustManager` customizado que aceita todos os certificados (`return true` em `HostnameVerifier`) ou desabilitar ATS globalmente (`NSAllowsArbitraryLoads = true`).
- Exportar `Activity`, `Service` ou `BroadcastReceiver` no `AndroidManifest.xml` sem `permission` ou validação estrita da `Intent` recebida.

## Validação

- Inspecionar `AndroidManifest.xml` (`usesCleartextTraffic`, `allowBackup`, `exported`), `Info.plist` (`NSAppTransportSecurity`) e variáveis públicas do bundle garantindo ausência de segredos.
- Testar fluxos negativos: tentativa de abrir Deep Link malicioso sem parâmetros válidos, sessão expirada/revogada e uso offline com token inválido.
- Verificar o binário de release (`.aab`/`.apk`/`.ipa`) confirmando ofuscação R8 ativa e ausência de `Log.d`/`print` expondo tokens.
- Não declarar o app "seguro" sem evidência objetiva dos checks de armazenamento, transporte, manifest e ausência de chaves privadas no pacote.

## Skills relacionadas

- `$specsfy-specialist-supabase` para políticas RLS no Postgres, claims confiáveis (`raw_app_meta_data`) e Storage privado.
- `$specsfy-specialist-firebase` para `firestore.rules`, App Check e sanitização de PII no Crashlytics.
- `$specsfy-specialist-mobile-persistence` para criptografia de banco local com SQLCipher e proteção de chaves no Keystore/Keychain.
- `$specsfy-specialist-mobile-deploy` para proteção de Keystores/Provisioning Profiles fora do Git e flags de release.
- `$specsfy-specialist-code-review` para revisão independente de trust boundaries e fluxos de autenticação.

Leia [references/standards.md](references/standards.md) para o mapeamento OWASP MASVS por plataforma, configurações obrigatórias de manifest e fontes oficiais de segurança mobile.

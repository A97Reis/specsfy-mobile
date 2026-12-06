# Checklist de Aprovação nas Lojas (Google Play & App Store)

Use este checklist antes de gerar o build final de produção (`.aab` / `.ipa`) com `$specsfy-specialist-mobile-deploy`.

## Apple App Store & TestFlight

| Item | O que conferir | Causa comum de rejeição (Guideline) |
| --- | --- | --- |
| **Exclusão de conta** | Se o app permite criar conta, deve oferecer exclusão definitiva de conta dentro do próprio app (sem exigir envio de e-mail manual). | Guideline 5.1.1(v) — Account Deletion |
| **Sign in with Apple** | Se o app oferece login social de terceiros (Google, Facebook, GitHub), deve oferecer **Sign in with Apple** com destaque equivalente. | Guideline 4.8 — Sign in with Apple |
| **Privacy Manifest** | Arquivo `PrivacyInfo.xcprivacy` atualizado declarando `NSPrivacyAccessedAPITypes` (UserDefaults, FileTimestamp, etc.) e SDKs de terceiros. | Apple Privacy Manifest Policy |
| **Permissões (`Info.plist`)** | Toda chave `NS*UsageDescription` (Câmera, Fotos, Localização, Notificações) explica em linguagem clara o benefício específico para o usuário, sem texto genérico. | Guideline 5.1.1 — Data Collection and Storage |
| **Conta de demonstração** | Fornecer usuário/senha de teste válido (ou código OTP fixo de revisão) no App Store Connect se o app exigir login. | Guideline 2.1 — App Completeness |
| **Sem placeholders / Crash** | Nenhuma tela "Em breve", lorem ipsum ou crash no iPad (mesmo em app focado em iPhone, a Apple testa em modo compatibilidade iPad). | Guideline 2.1 — Performance / Completeness |

## Google Play Console

| Item | O que conferir | Requisito obrigatório |
| --- | --- | --- |
| **Formato `.aab`** | Submeter Android App Bundle (`.aab`), nunca `.apk`, com **Play App Signing** ativado. | Google Play Publishing Format |
| **Target API Level** | `targetSdk` no `build.gradle.kts` alinhado à API mínima exigida pelo Google Play no ano vigente (geralmente Android 14/15+). | Google Play Target API Policy |
| **Data Safety Form** | Formulário de Segurança de Dados no Console espelhando exatamente os dados coletados por Auth, Analytics, Crashlytics e SDKs (incluindo link para Política de Privacidade pública e exclusão de conta). | Google Play User Data Policy |
| **Permissões Sensíveis** | Evitar permissões restritas (`READ_SMS`, `QUERY_ALL_PACKAGES`, `ACCESS_BACKGROUND_LOCATION`) sem justificativa formal aprovada no Console. | Permissions Policy |
| **Upload de Símbolos (R8)** | Enviar `mapping.txt` gerado pelo R8/ProGuard para o Play Console e Crashlytics para desofuscar stack traces em produção. | Play Vitals / Crashlytics |
| **Staged Rollout** | Iniciar liberação em `10%` -> `25%` -> `50%` -> `100%` monitorando Crash-free rate e ANRs. | Boas práticas de produção |

## Fontes oficiais

- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Apple Account Deletion Requirements: https://developer.apple.com/support/offering-account-deletion-in-your-app/
- Google Play Policy Center: https://support.google.com/googleplay/android-developer/topic/9858052
- Google Play Target API Level Requirements: https://developer.android.com/google/play/requirements/target-sdk

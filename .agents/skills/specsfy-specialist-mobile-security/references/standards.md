# Padrões e referências de Segurança Mobile (OWASP MASVS)

## Matriz de Controles por Plataforma Mobile

| Controle OWASP MASVS | Android Nativo / KMP | iOS Nativo (Swift) | Flutter / React Native / Ionic |
| --- | --- | --- | --- |
| **MASVS-STORAGE** (Tokens & Segredos) | Android Keystore + Tink / EncryptedSharedPreferences | Keychain Services (`kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`) | `flutter_secure_storage` / `expo-secure-store` / Keychain plugin |
| **MASVS-NETWORK** (Transporte Seguro) | `android:usesCleartextTraffic="false"` + `network_security_config.xml` | App Transport Security (ATS) ativo por padrão | ATS (iOS) + Network Security Config (Android) |
| **MASVS-AUTH** (Biometria & OAuth) | `BiometricPrompt` + `CryptoObject` + Custom Tabs (PKCE) | `LAContext` / Keychain `SecAccessControl` + `ASWebAuthenticationSession` | `local_auth` / `expo-local-authentication` + PKCE |
| **MASVS-PLATFORM** (Deep Links & UI) | App Links (`autoVerify="true"`), `exported="false"`, `FLAG_SECURE` | Universal Links (`associated-domains`), privacy overlay em background | Universal Links / App Links verificados, nunca `WebView` aberta a URLs arbitrárias |
| **MASVS-RESILIENCE** (Build Release) | R8 (`isMinifyEnabled = true`, `isShrinkResources = true`) | Strip symbols + proteção contra logs `OSLog` privados | `--obfuscate --split-debug-info` (Flutter) / Hermes bytecode (RN) |

## Fontes oficiais

- OWASP Mobile Application Security (MASVS & MASTG): https://mas.owasp.org/
- Android App Security Best Practices: https://developer.android.com/privacy-and-security/security-tips
- Android Network Security Configuration: https://developer.android.com/privacy-and-security/security-config
- Apple Platform Security & Keychain: https://developer.apple.com/documentation/security
- Apple App Transport Security (ATS): https://developer.apple.com/documentation/bundleresources/information_property_list/nsapptransportsecurity

# Presets de Tarefas por Plataforma Mobile

Use os caminhos, comandos e convenções abaixo ao preencher a Seção `14. Tarefas` em `$specsfy-05-tasks`:

## 1. Android Nativo / KMP / CMP
- **Teste TDD**: `src/test/kotlin/.../RecursoViewModelTest.kt` ou `composeApp/src/commonTest/kotlin/.../RecursoViewModelTest.kt`
- **Comando de verificação**: `./gradlew testDebugUnitTest` (ou `./gradlew allTests`)
- **Migration local**: `composeApp/src/commonMain/sqldelight/.../1.sqm` ou `app/schemas/.../Migration1To2.kt`
- **Tela (Fase de interface)**: `src/main/kotlin/.../RecursoScreen.kt` (ou `commonMain/kotlin/.../RecursoScreen.kt`)

## 2. iOS Nativo (Swift & SwiftUI)
- **Teste TDD**: `Tests/AppTests/RecursoViewModelTests.swift` ou `iosAppTests/RecursoViewModelTests.swift`
- **Comando de verificação**: `swift test` ou `xcodebuild test -scheme <Scheme> -destination 'platform=iOS Simulator,name=iPhone 16'`
- **Migration local**: `Sources/Persistence/Migrations/SchemaV2Migration.swift`
- **Tela (Fase de interface)**: `Sources/Features/Recurso/RecursoView.swift`

## 3. Flutter (Dart 3)
- **Teste TDD**: `test/features/recurso/recurso_notifier_test.dart` e `test/features/recurso/recurso_page_test.dart`
- **Comando de verificação**: `flutter analyze && flutter test`
- **Migration local**: `lib/core/database/migrations/migration_v2.dart` (Drift)
- **Tela (Fase de interface)**: `lib/features/recurso/presentation/recurso_page.dart`

## 4. React Native / Expo (TypeScript)
- **Teste TDD**: `src/features/recurso/__tests__/RecursoScreen.test.tsx`
- **Comando de verificação**: `npx tsc --noEmit && npx jest --watchAll=false`
- **Migration local**: `src/database/migrations/002_recurso.ts`
- **Tela (Fase de interface)**: `app/(tabs)/recurso.tsx` ou `src/features/recurso/RecursoScreen.tsx`

## 5. Ionic & Capacitor (TypeScript)
- **Teste TDD**: `src/pages/recurso/RecursoPage.spec.ts`
- **Comando de verificação**: `npx tsc --noEmit && npm test -- --run`
- **Tela (Fase de interface)**: `src/pages/recurso/RecursoPage.tsx`

## 6. Supabase (Backend compartilhado)
- **Migration remota**: `supabase/migrations/AAAA_MM_DD_HHMMSS_recurso.sql`
- **Comandos de evidência (`[MIGRATION]`)**: `supabase db reset` (ou `supabase migration up`) e `supabase migration list`

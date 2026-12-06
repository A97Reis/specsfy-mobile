# Padrões e referências de Performance Mobile

## Orçamentos e Limiares Numéricos Recomendados

| Métrica | Alvo Recomendado | Limite Crítico (Play Vitals / HIG) | Como Medir em Release |
| --- | --- | --- | --- |
| **Frame Budget (60 Hz / 120 Hz)** | `< 16.6 ms` (60Hz) / `< 8.3 ms` (120Hz) | Frozen frames (`> 700ms`) < `0.1%` | Perfetto / Xcode Core Animation / Flutter DevTools |
| **Cold Start (TTID)** | `< 1.0 s` – `1.5 s` | `> 5.0 s` (Android Vitals excessive slow cold start) | `adb shell am start -W` / Macrobenchmark `StartupTimingMetric` |
| **Warm Start** | `< 500 ms` | `> 2.0 s` | Macrobenchmark / Instruments App Launch |
| **ANR (Application Not Responding)** | `0%` (nenhuma trava > 5s na Main Thread) | `< 0.47%` (Play Console bad behavior threshold) | Play Vitals / StrictMode (em Debug) |

## Estratégias por Plataforma

- **Android / CMP**: Gerar **Baseline Profiles** (`androidx.benchmark:benchmark-macro-junit4`) para pré-compilar caminhos quentes de startup e scroll; usar `key` e `contentType` em `LazyColumn`.
- **iOS**: Usar `os_signpost` + **Instruments Time Profiler** e **Allocations**; evitar trabalho síncrono no `App.init()` e usar `LazyVStack`/`List` com identificadores estáveis.
- **Flutter**: Medir sempre com `flutter run --profile`; mover parsing pesado para `Isolate.run()`; usar `const` widgets e `RepaintBoundary` em animações isoladas.
- **React Native**: Ativar **Hermes** e **New Architecture**; usar `@shopify/flash-list` com `estimatedItemSize`, `expo-image` para cache nativo e `react-native-reanimated` na UI thread.

## Fontes oficiais

- Android App Performance Overview & Baseline Profiles: https://developer.android.com/topic/performance/overview
- Android Vitals (Startup, Jank, ANR): https://developer.android.com/topic/performance/vitals
- Apple Improving Your App's Performance: https://developer.apple.com/documentation/xcode/improving-your-app-s-performance
- Flutter Performance Best Practices: https://docs.flutter.dev/perf/best-practices
- React Native Performance Overview: https://reactnative.dev/docs/performance

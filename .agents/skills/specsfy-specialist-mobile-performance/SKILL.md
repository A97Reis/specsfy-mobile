---
name: specsfy-specialist-mobile-performance
description: "Otimizar e auditar performance em aplicativos móveis — Startup Time (TTID/TTFD), fluidez de renderização (60/120 fps, recomposições Compose, rebuilds Flutter, FlashList/Reanimated), consumo de memória/bateria, Baseline Profiles e paginação/cache de imagens. Use quando houver metas de latência/fluidez (NFR) ou otimização proativa; para investigar bugs, crashes ou ANRs use `$specsfy-specialist-debugging`."
---

# Performance Mobile

## Quando usar

- Acionar quando a spec definir requisitos não funcionais (`NFR`) de performance mobile (tempo de inicialização/cold start, fluidez de rolagem a 60/120 fps, limite de memória ou consumo de bateria).
- Acionar também para otimizar listas densas, carregamento de imagens, recomposições excessivas no Jetpack Compose/CMP, reconstruções de widgets no Flutter, renders no React Native ou configurar Baseline Profiles / App Startup no Android.
- Não acionar para investigar a causa raiz de um bug funcional, crash ou ANR já quebrado; usar `$specsfy-specialist-debugging` primeiro e trazer o diagnóstico para cá quando o problema for otimização estrutural.
- Combinar com o especialista da plataforma (`$specsfy-specialist-android`, `$specsfy-specialist-ios`, `$specsfy-specialist-flutter`, `$specsfy-specialist-react-native`, `$specsfy-specialist-ionic` ou `$specsfy-specialist-cmp`).

## Fluxo

1. Definir o orçamento mensurável de performance (ex.: Cold Start `TTID < 1.5s`, jank `< 1%` dos frames, orçamento de frame `16.6ms` a 60Hz ou `8.3ms` a 120Hz) antes de qualquer alteração.
2. Medir o baseline real em **build de Release** (nunca em Debug, pois Debug desabilita otimizações JIT/AOT/R8 e distorce completamente o profiling).
3. Isolar e eliminar trabalho síncrono da Main/UI Thread durante inicialização e rolagem (I/O de disco, parsing de JSON, inicialização ansiosa de SDKs não críticos, decodificação de imagens grandes).
4. Otimizar listas e árvores de UI: chaves estáveis (`key`) em listas recicladas, estabilidade de parâmetros no Compose (`@Immutable`/`@Stable`), `const` no Flutter, `FlashList` + `memo` no React Native, e cache em memória/disco para imagens (`Coil`, `Kingfisher`/`Nuke`, `cached_network_image`, `expo-image`).
5. Configurar otimizações de compilação e startup da plataforma: **Baseline Profiles** + `App Startup` no Android, `Isolate.run` no Flutter, Hermes + New Architecture no React Native.
6. Reexecutar a medição no mesmo dispositivo/cenário em modo Release e comparar o delta antes/depois.

## Padrões

- Medir performance exclusivamente em builds `Release` (ou `Profile` no Flutter) em dispositivo físico ou emulador representativo — medições em modo `Debug` são inválidas.
- Adiar inicialização de SDKs pesados (analytics, crash reporting secundário, mapas) para depois do primeiro frame desenhado (`reportFullyDrawn()` / `addPostFrameCallback`) ou inicialização sob demanda.
- Dimensionar e decodificar imagens no tamanho exato do container exibido (downsampling), evitando carregar bitmaps 4K na memória para miniaturas de `64dp`.
- Paginar consultas locais e remotas (`Paging 3`, `limit/offset` ou cursor) em vez de carregar milhares de registros na memória de uma só vez.

## Antipadrões

- Otimizar prematuramente sem baseline medido em Release, adicionando complexidade que não move o ponteiro de TTID ou FPS.
- Executar `SharedPreferences.getString` síncrono, parsing JSON pesado ou inicialização de banco na `Application.onCreate()` / `main()` antes de `runApp`/`setContent`, travando o Cold Start.
- Usar `ScrollView`/`Column` sem reciclagem para listas longas ou omitir `key`/`contentType` em `LazyColumn`/`FlatList`/`ListView.builder`.
- Deixar animações rodando continuamente em segundo plano ou quando a tela não está visível.

## Validação

- Comparar métricas antes e depois da otimização em build Release usando a ferramenta oficial da plataforma: **Macrobenchmark / Perfetto** (Android), **Xcode Instruments Time Profiler** (iOS), **Flutter DevTools Frame Chart** (Flutter) ou **React Native Performance Monitor / Flashlight**.
- Comprovar zero frames travados em rolagem rápida de lista com imagens e ausência de crescimento contínuo de heap (memory leak) após navegar ida-e-volta 10 vezes.
- Não declarar uma tela "rápida" ou "60fps" sem medição registrada em build Release/Profile.

## Skills relacionadas

- `$specsfy-specialist-debugging` para investigar causa raiz de crashes, ANRs e regressões intermitentes antes de otimizar.
- `$specsfy-specialist-android`, `$specsfy-specialist-ios`, `$specsfy-specialist-flutter`, `$specsfy-specialist-react-native`, `$specsfy-specialist-ionic` e `$specsfy-specialist-cmp` para APIs específicas de cada runtime.
- `$specsfy-specialist-mobile-persistence` para indexação de queries SQLite/Room/Drift e paginação offline-first.

Leia [references/standards.md](references/standards.md) para limiares de Cold Start e Frame Budget, ferramentas de profiling em Release por plataforma e fontes oficiais.

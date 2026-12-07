This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Este projeto

Aplicativo de campo do sistema de vistorias. O vistoriador abre a vistoria do
dia, percorre o checklist, marca a situação de cada item, tira foto e escreve
observação. Precisa funcionar sem sinal — o painel do escritório é outro
projeto (vistoria-web).

### Stack específica

- SQLite local (`expo-sqlite`) — não backend remoto. Ver `src/db/`.
- `expo-image-picker` para a câmera.
- Sem estado de servidor: não há API para chamar ainda (ver "Decisões em
  aberto" abaixo). Toda leitura e escrita é local.

### Estrutura

```
src/
  app/        rotas do Expo Router — cada arquivo é uma tela
  db/         schema, semente e acesso ao SQLite (schema.ts, seed.ts,
              repositorio.ts, init.ts)
  types/      tipos deste projeto, estendendo os de vistoria-dominio
```

DM-01/DM-02 e a regra de progresso vêm do pacote `vistoria-dominio`
(github.com/adrianosantostreina/vistoria-dominio), compartilhado com o
vistoria-web — não existe mais `services/` local.

### Convenções

- Nenhuma regra de domínio nova em tela nem em `db/` — se for regra de
  negócio pura (não específica deste app), propor no `vistoria-dominio`,
  não aqui.
- Tela não monta SQL — só chama funções de `db/repositorio.ts`.
- Datas trafegam como string ISO em UTC, nunca objeto `Date` guardado.
- `DM-03`: a data de conclusão é sempre `new Date().toISOString()` capturada
  no aparelho no momento da finalização — nunca calculada a partir de um
  timestamp de servidor.

### Como rodar e verificar

```bash
npm install
npx expo run:android    # build nativo + instala no emulador/aparelho
                         # (Expo Go não serve: o app usa módulos nativos)
npm test                # jest — regras de domínio
npm run check           # tsc --noEmit + expo lint + jest
```

As regras da casa — as que valem para todos os projetos do sistema — estão
em `../vistoria-harness/RULES.md`, e a Constitution completa em
`../vistoria-harness/CONSTITUTION.md`. Leia as duas antes de alterar código.
Não copie o conteúdo delas para cá — consulte a fonte.

### Decisões em aberto

- Sincronização com o backend do escritório: ainda não existe. Hoje o app
  só lê e escreve local. Ver `docs/DECISIONS.md`.

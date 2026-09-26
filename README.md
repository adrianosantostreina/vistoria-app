# Vistoria App — projeto de exemplo do livro

App de campo do sistema de vistorias. É o par do
[vistoria-web](https://github.com/adrianosantostreina/vistoria-web) — o
painel do escritório — e existe para que os exemplos do livro
**Desenvolvimento Acelerado com IA** (Adriano Santos) sejam código que roda
de verdade, não trechos ilustrativos.

O vistoriador abre a vistoria do dia, percorre o checklist, marca a situação
de cada item, tira foto e escreve observação. Precisa funcionar sem sinal —
por isso todo o armazenamento é local.

## Rodar

Este app usa módulos nativos (SQLite, câmera), então o **Expo Go não
serve** — precisa de um build de desenvolvimento.

```bash
npm install
npx expo run:android    # build nativo + instala no emulador/aparelho
```

Não precisa de backend nem de conta na nuvem. Os dados vivem em SQLite
local (`expo-sqlite`); uma vistoria de exemplo é semeada automaticamente na
primeira abertura.

## Verificar

```bash
npm test         # jest — regras de domínio (DM-01/DM-02/DM-03)
npm run check    # tsc --noEmit + expo lint + jest
```

A camada de persistência (`db/repositorio.ts`) não roda sob Jest —
`expo-sqlite` é binding nativo, não existe fora do runtime da Expo. Ela é
verificada rodando o app de verdade. Ver `docs/DECISIONS.md`.

## O harness

| Arquivo | Papel |
|---|---|
| `AGENTS.md` (`CLAUDE.md` só reexporta) | Contexto — o Expo já traz uma parte, o projeto estende |
| `.claude/rules/RULES.md` | Regras — o que nunca se faz aqui |
| `docs/spec/CONSTITUTION.md` | Constitution — regras com código citável |
| `docs/DECISIONS.md` | Memória — decisões, achados reais e o porquê de cada um |

## Estrutura

```
src/
  app/        rotas do Expo Router — cada arquivo é uma tela
  db/         schema, semente e acesso ao SQLite
  types/      tipos deste projeto, estendendo os de vistoria-dominio
```

DM-01, DM-02 e a contagem de progresso vêm de
[vistoria-dominio](https://github.com/adrianosantostreina/vistoria-dominio)
— o mesmo pacote que o vistoria-web usa. Não é mais duplicado: era o ponto
de partida deliberado (Capítulo 19 do livro), até virar dor de verdade e
ser extraído (Capítulo 20). Ver `docs/DECISIONS.md`.

## Licença

Material de apoio do livro. Use à vontade nos seus projetos.

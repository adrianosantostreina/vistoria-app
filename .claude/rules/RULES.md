# Regras do projeto — vistoria-app

As regras da casa (dano, domínio, AR-01 a AR-05, QC) vêm do vistoria-harness,
importadas pelo CLAUDE.md. Aqui ficam só as projeções deste projeto.

## Dano

- Nunca editar `android/` ou `ios/` à mão — são gerados (Continuous Native
  Generation). Configuração nativa vai em `app.json` ou config plugin.

## Arquitetura

- AR-02 neste projeto: tela não monta SQL — só chama `db/repositorio.ts`.
- AR-05: todo dado nasce local. Nenhuma tela pode assumir rede disponível.
- Regra de negócio pura vem de `vistoria-dominio` (AR-03). Não há
  `services/` local: nada de regra em tela nem em `db/`.

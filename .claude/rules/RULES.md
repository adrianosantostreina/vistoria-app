# Regras do projeto

Projeção operacional da `docs/spec/CONSTITUTION.md`.

## Dano

- Nunca instalar dependência sem autorização explícita.
- Nunca fazer commit, push ou merge automaticamente.
- Nunca editar `android/` ou `ios/` à mão — são gerados (Continuous Native
  Generation). Configuração nativa vai em `app.json` ou config plugin.

## Arquitetura

- Regra de negócio mora em `services/` (AR-01), nunca em tela.
- Tela não monta SQL (AR-02) — só chama `db/repositorio.ts`.
- Todo dado nasce local primeiro (AR-05). Nenhuma tela pode assumir rede
  disponível.

## Domínio

- Vistoria finalizada é imutável (DM-01).
- Item obrigatório sem foto impede finalização (DM-02).
- Data de conclusão é sempre a do dispositivo em campo (DM-03).

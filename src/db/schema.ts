/**
 * Schema do banco local do app de campo.
 *
 * Mesmo desenho do vistoria-web (ver src/mocks/schema.sql.ts lá): tabelas
 * `vistoria` e `item_vistoria` quase idênticas. A diferença real é
 * `foto_uri` em vez de `foto_url` — aqui a foto é um arquivo no próprio
 * aparelho, não algo que já subiu para algum lugar.
 *
 * `cliente` e `modelo` são referência somente-leitura: chegam do escritório
 * (simulado por semente, por enquanto — a sincronização de verdade é
 * assunto do Capítulo 20).
 */
export const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS cliente (
  id    TEXT PRIMARY KEY,
  nome  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS modelo (
  id    TEXT PRIMARY KEY,
  nome  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS item_modelo (
  id           TEXT PRIMARY KEY,
  modelo_id    TEXT NOT NULL REFERENCES modelo(id) ON DELETE CASCADE,
  descricao    TEXT NOT NULL,
  obrigatorio  INTEGER NOT NULL CHECK (obrigatorio IN (0, 1)),
  ordem        INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS vistoria (
  id             TEXT PRIMARY KEY,
  cliente_id     TEXT NOT NULL REFERENCES cliente(id),
  modelo_id      TEXT NOT NULL REFERENCES modelo(id),
  status         TEXT NOT NULL CHECK (
                   status IN ('agendada', 'em_andamento', 'finalizada')),
  agendada_para  TEXT NOT NULL,
  concluida_em   TEXT
);

CREATE TABLE IF NOT EXISTS item_vistoria (
  id              TEXT PRIMARY KEY,
  vistoria_id     TEXT NOT NULL REFERENCES vistoria(id) ON DELETE CASCADE,
  item_modelo_id  TEXT NOT NULL,
  descricao       TEXT NOT NULL,
  obrigatorio     INTEGER NOT NULL CHECK (obrigatorio IN (0, 1)),
  situacao        TEXT NOT NULL CHECK (
                    situacao IN ('pendente', 'conforme', 'nao_conforme')),
  observacao      TEXT NOT NULL DEFAULT '',
  foto_uri        TEXT,
  ordem           INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_item_vistoria_vistoria
  ON item_vistoria(vistoria_id);
`

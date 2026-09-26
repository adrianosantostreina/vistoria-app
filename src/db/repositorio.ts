import type { SQLiteDatabase } from 'expo-sqlite'
import type { ItemVistoria, Situacao, Vistoria } from '../types'

interface LinhaVistoria {
  id: string
  cliente_id: string
  cliente_nome: string
  modelo_id: string
  modelo_nome: string
  status: Vistoria['status']
  agendada_para: string
  concluida_em: string | null
}

interface LinhaItem {
  id: string
  item_modelo_id: string
  descricao: string
  obrigatorio: number
  situacao: Situacao
  observacao: string
  foto_uri: string | null
}

async function itensDe(db: SQLiteDatabase, vistoriaId: string): Promise<ItemVistoria[]> {
  const linhas = await db.getAllAsync<LinhaItem>(
    `SELECT id, item_modelo_id, descricao, obrigatorio, situacao,
            observacao, foto_uri
       FROM item_vistoria WHERE vistoria_id = ? ORDER BY ordem`,
    vistoriaId,
  )
  return linhas.map((l) => ({
    id: l.id,
    itemModeloId: l.item_modelo_id,
    descricao: l.descricao,
    obrigatorio: l.obrigatorio === 1,
    situacao: l.situacao,
    observacao: l.observacao,
    fotoUri: l.foto_uri,
  }))
}

const SELECT_VISTORIA = `
  SELECT v.id, v.cliente_id, c.nome AS cliente_nome, v.modelo_id,
         m.nome AS modelo_nome, v.status, v.agendada_para, v.concluida_em
    FROM vistoria v
    JOIN cliente c ON c.id = v.cliente_id
    JOIN modelo m ON m.id = v.modelo_id
`

async function montar(db: SQLiteDatabase, linha: LinhaVistoria): Promise<Vistoria> {
  return {
    id: linha.id,
    clienteId: linha.cliente_id,
    clienteNome: linha.cliente_nome,
    modeloId: linha.modelo_id,
    modeloNome: linha.modelo_nome,
    status: linha.status,
    agendadaPara: linha.agendada_para,
    concluidaEm: linha.concluida_em,
    itens: await itensDe(db, linha.id),
  }
}

export async function listarVistorias(db: SQLiteDatabase): Promise<Vistoria[]> {
  const linhas = await db.getAllAsync<LinhaVistoria>(
    `${SELECT_VISTORIA} ORDER BY v.agendada_para`,
  )
  return Promise.all(linhas.map((l) => montar(db, l)))
}

export async function obterVistoria(
  db: SQLiteDatabase,
  id: string,
): Promise<Vistoria | null> {
  const linha = await db.getFirstAsync<LinhaVistoria>(
    `${SELECT_VISTORIA} WHERE v.id = ?`,
    id,
  )
  return linha ? montar(db, linha) : null
}

export async function atualizarItem(
  db: SQLiteDatabase,
  itemId: string,
  dados: { situacao?: Situacao; observacao?: string; fotoUri?: string | null },
): Promise<void> {
  if (dados.situacao !== undefined) {
    await db.runAsync(
      'UPDATE item_vistoria SET situacao = ? WHERE id = ?',
      dados.situacao,
      itemId,
    )
  }
  if (dados.observacao !== undefined) {
    await db.runAsync(
      'UPDATE item_vistoria SET observacao = ? WHERE id = ?',
      dados.observacao,
      itemId,
    )
  }
  if (dados.fotoUri !== undefined) {
    await db.runAsync(
      'UPDATE item_vistoria SET foto_uri = ? WHERE id = ?',
      dados.fotoUri,
      itemId,
    )
  }
}

export async function marcarEmAndamento(db: SQLiteDatabase, id: string): Promise<void> {
  await db.runAsync(
    "UPDATE vistoria SET status = 'em_andamento' WHERE id = ? AND status = 'agendada'",
    id,
  )
}

/**
 * Finaliza localmente. `concluidaEm` vem de quem chama — sempre a data do
 * dispositivo (DM-03), nunca calculada aqui a partir de "agora do servidor",
 * porque não existe servidor no momento em que isso roda.
 */
export async function finalizar(
  db: SQLiteDatabase,
  id: string,
  concluidaEm: string,
): Promise<void> {
  await db.runAsync(
    "UPDATE vistoria SET status = 'finalizada', concluida_em = ? WHERE id = ?",
    concluidaEm,
    id,
  )
}

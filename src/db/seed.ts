import type { SQLiteDatabase } from 'expo-sqlite'

/**
 * Dados de exemplo: uma vistoria de hoje, já em andamento, para o
 * vistoriador abrir o app e ter algo real para percorrer — mesmo espírito
 * das sementes do vistoria-web.
 */
export async function semear(db: SQLiteDatabase): Promise<void> {
  const existe = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM vistoria',
  )
  if (existe && existe.total > 0) return

  const hoje = new Date().toISOString()

  await db.execAsync(`
    INSERT INTO cliente (id, nome) VALUES
      ('cli-1', 'Construtora Aurora'),
      ('cli-2', 'Condomínio Parque das Flores');

    INSERT INTO modelo (id, nome) VALUES
      ('mod-1', 'Telhado residencial');

    INSERT INTO item_modelo (id, modelo_id, descricao, obrigatorio, ordem) VALUES
      ('im-1', 'mod-1', 'Estrutura de apoio', 1, 0),
      ('im-2', 'mod-1', 'Calhas e rufos', 1, 1),
      ('im-3', 'mod-1', 'Telhas quebradas', 1, 2),
      ('im-4', 'mod-1', 'Vegetação sobre o telhado', 0, 3);
  `)

  await db.runAsync(
    `INSERT INTO vistoria
       (id, cliente_id, modelo_id, status, agendada_para, concluida_em)
     VALUES ('vis-1', 'cli-2', 'mod-1', 'em_andamento', ?, NULL)`,
    hoje,
  )

  // O item já marcado "conforme" tem foto — semear um obrigatório como
  // conforme sem foto violaria a DM-02 antes mesmo de o app abrir.
  const itens = [
    ['iv-1', 'im-1', 'Estrutura de apoio', 1, 'conforme', '/seed/estrutura.jpg', 0],
    ['iv-2', 'im-2', 'Calhas e rufos', 1, 'pendente', null, 1],
    ['iv-3', 'im-3', 'Telhas quebradas', 1, 'pendente', null, 2],
    ['iv-4', 'im-4', 'Vegetação sobre o telhado', 0, 'pendente', null, 3],
  ] as const

  for (const [id, itemModeloId, descricao, obrigatorio, situacao, fotoUri, ordem] of itens) {
    await db.runAsync(
      `INSERT INTO item_vistoria
         (id, vistoria_id, item_modelo_id, descricao, obrigatorio, situacao,
          observacao, foto_uri, ordem)
       VALUES (?, 'vis-1', ?, ?, ?, ?, '', ?, ?)`,
      [id, itemModeloId, descricao, obrigatorio, situacao, fotoUri, ordem],
    )
  }
}

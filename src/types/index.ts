/**
 * Tipos do app de campo.
 *
 * Deliberadamente parecidos com os do vistoria-web (mesmo domínio, mesmas
 * regras) — a duplicação é o ponto de partida do Capítulo 20, não um
 * descuido. Uma diferença real: aqui a foto é um arquivo local (`fotoUri`),
 * não uma URL de servidor — o dispositivo pode estar sem sinal.
 */

export interface ItemModelo {
  id: string
  descricao: string
  obrigatorio: boolean
}

export interface ModeloVistoria {
  id: string
  nome: string
  itens: ItemModelo[]
}

export interface Cliente {
  id: string
  nome: string
}

export type StatusVistoria = 'agendada' | 'em_andamento' | 'finalizada'
export type Situacao = 'pendente' | 'conforme' | 'nao_conforme'

export interface ItemVistoria {
  id: string
  itemModeloId: string
  descricao: string
  obrigatorio: boolean
  situacao: Situacao
  observacao: string
  fotoUri: string | null
}

export interface Vistoria {
  id: string
  clienteId: string
  clienteNome: string
  modeloId: string
  modeloNome: string
  status: StatusVistoria
  agendadaPara: string
  /** Data do dispositivo em campo — nunca a do servidor (DM-03). */
  concluidaEm: string | null
  itens: ItemVistoria[]
}

/**
 * `Vistoria` base, `ItemVistoria`, `StatusVistoria` e `Situacao` vêm de
 * vistoria-dominio — a mesma forma usada pelo painel web. Este projeto
 * estende `Vistoria` com o nome do cliente e do modelo já resolvidos,
 * porque a tela de lista não tem uma tabela de clientes/modelos separada
 * para consultar.
 */
import type { Vistoria as VistoriaBase } from 'vistoria-dominio'

export type { ItemVistoria, StatusVistoria, Situacao } from 'vistoria-dominio'

export interface Vistoria extends VistoriaBase {
  clienteNome: string
  modeloNome: string
}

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

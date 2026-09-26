import { ItemPendenteError, VistoriaFinalizadaError } from './erros'
import type { Vistoria } from '../types'

/**
 * Regra de negócio pura — testável sem renderizar nada, sem tocar em
 * SQLite. Mesma forma do vistoria-web (ver services/vistorias.ts lá).
 */

/** DM-02 — item obrigatório sem foto impede a finalização. */
export function itensObrigatoriosPendentes(vistoria: Vistoria): string[] {
  return vistoria.itens
    .filter((item) => item.obrigatorio && !item.fotoUri)
    .map((item) => item.descricao)
}

export function podeFinalizar(vistoria: Vistoria): boolean {
  return (
    vistoria.status !== 'finalizada' &&
    itensObrigatoriosPendentes(vistoria).length === 0
  )
}

/** DM-01 — vistoria finalizada é imutável. */
export function garantirEditavel(vistoria: Vistoria): void {
  if (vistoria.status === 'finalizada') {
    throw new VistoriaFinalizadaError()
  }
}

export function validarFinalizacao(vistoria: Vistoria): void {
  garantirEditavel(vistoria)
  const pendentes = itensObrigatoriosPendentes(vistoria)
  if (pendentes.length > 0) {
    throw new ItemPendenteError(pendentes)
  }
}

export function progresso(vistoria: Vistoria): { feitos: number; total: number } {
  const total = vistoria.itens.length
  const feitos = vistoria.itens.filter((i) => i.situacao !== 'pendente').length
  return { feitos, total }
}

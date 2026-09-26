import { describe, expect, it } from '@jest/globals'
import {
  garantirEditavel,
  itensObrigatoriosPendentes,
  podeFinalizar,
  progresso,
  validarFinalizacao,
} from './vistorias'
import { ItemPendenteError, VistoriaFinalizadaError } from './erros'
import type { Vistoria } from '../types'

function vistoria(parcial: Partial<Vistoria> = {}): Vistoria {
  return {
    id: 'vis-teste',
    clienteId: 'cli-1',
    clienteNome: 'Construtora Aurora',
    modeloId: 'mod-1',
    modeloNome: 'Telhado residencial',
    status: 'em_andamento',
    agendadaPara: '2026-03-10T12:00:00.000Z',
    concluidaEm: null,
    itens: [
      {
        id: 'iv-1',
        itemModeloId: 'im-1',
        descricao: 'Estrutura de apoio',
        obrigatorio: true,
        situacao: 'conforme',
        observacao: '',
        fotoUri: 'file:///fotos/1.jpg',
      },
      {
        id: 'iv-2',
        itemModeloId: 'im-2',
        descricao: 'Calhas e rufos',
        obrigatorio: true,
        situacao: 'conforme',
        observacao: '',
        fotoUri: 'file:///fotos/2.jpg',
      },
      {
        id: 'iv-3',
        itemModeloId: 'im-3',
        descricao: 'Vegetação sobre o telhado',
        obrigatorio: false,
        situacao: 'pendente',
        observacao: '',
        fotoUri: null,
      },
    ],
    ...parcial,
  }
}

function semFotoNoObrigatorio(): Vistoria {
  const v = vistoria()
  v.itens[1] = { ...v.itens[1], fotoUri: null }
  return v
}

describe('regras de domínio da vistoria (app de campo)', () => {
  it('DM-02: bloqueia finalização com item obrigatório sem foto', () => {
    expect(() => validarFinalizacao(semFotoNoObrigatorio())).toThrow(
      ItemPendenteError,
    )
  })

  it('DM-02: item não obrigatório sem foto não impede a finalização', () => {
    expect(() => validarFinalizacao(vistoria())).not.toThrow()
    expect(podeFinalizar(vistoria())).toBe(true)
  })

  it('DM-02: informa quais itens estão pendentes', () => {
    expect(itensObrigatoriosPendentes(semFotoNoObrigatorio())).toEqual([
      'Calhas e rufos',
    ])
  })

  it('DM-01: vistoria finalizada é imutável', () => {
    const finalizada = vistoria({ status: 'finalizada' })
    expect(() => garantirEditavel(finalizada)).toThrow(VistoriaFinalizadaError)
    expect(podeFinalizar(finalizada)).toBe(false)
  })

  it('conta o progresso pelos itens já avaliados', () => {
    expect(progresso(vistoria())).toEqual({ feitos: 2, total: 3 })
  })
})

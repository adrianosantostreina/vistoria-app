import { expect, it } from '@jest/globals'
import {
  VistoriaFinalizadaError,
  podeFinalizar,
  validarFinalizacao,
} from 'vistoria-dominio'
import type { Vistoria } from 'vistoria-dominio'

/**
 * Cobertura exaustiva das regras (DM-01, DM-02, progresso) mora em
 * vistoria-dominio, testada lá. Aqui é só o smoke test: confirma que o
 * pacote resolve corretamente dentro do runtime da Expo/Metro — que já se
 * provou diferente do runtime web em outras camadas (Capítulo 19).
 */
it('DM-01/DM-02 chegam de vistoria-dominio com o comportamento esperado', () => {
  const finalizada: Vistoria = {
    id: 'vis-x',
    clienteId: 'cli-1',
    modeloId: 'mod-1',
    status: 'finalizada',
    agendadaPara: '2026-03-10T12:00:00.000Z',
    concluidaEm: '2026-03-10T12:00:00.000Z',
    itens: [],
  }
  expect(() => validarFinalizacao(finalizada)).toThrow(VistoriaFinalizadaError)
  expect(podeFinalizar(finalizada)).toBe(false)
})

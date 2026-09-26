/**
 * Erros de domínio — mesma forma do vistoria-web (ver services/erros.ts lá).
 */

export class ErroDeDominio extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = new.target.name
  }
}

/** DM-01 — vistoria finalizada é imutável. */
export class VistoriaFinalizadaError extends ErroDeDominio {
  constructor() {
    super('Vistoria finalizada não pode ser alterada.')
  }
}

/** DM-02 — item obrigatório sem foto impede a finalização. */
export class ItemPendenteError extends ErroDeDominio {
  readonly pendentes: string[]

  constructor(pendentes: string[]) {
    super(
      `Itens obrigatórios sem foto impedem a finalização: ${pendentes.join(', ')}.`,
    )
    this.pendentes = pendentes
  }
}

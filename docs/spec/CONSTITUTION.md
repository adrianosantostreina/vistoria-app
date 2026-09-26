# Constitution — App de campo (Sistema de Vistorias)

Regras inquebráveis do projeto. Mesmo domínio do vistoria-web — os códigos
DM-01/02/03 são os mesmos propositalmente, porque descrevem a mesma regra
de negócio vista do lado do campo.

## Arquitetura (AR)

AR-01  Regra de negócio mora em `services/`, nunca em tela.

AR-02  Tela não monta SQL. Toda leitura e escrita passa por
       `db/repositorio.ts`.

AR-05  Todo dado nasce local primeiro. Nenhuma tela espera resposta de rede
       para funcionar — o aparelho pode estar sem sinal a vistoria inteira.

## Qualidade (QC)

QC-01  Toda regra de domínio tem teste antes de ser considerada pronta.

## Domínio (DM)

DM-01  Vistoria finalizada é imutável.

DM-02  Item obrigatório sem foto impede a finalização.

DM-03  Data de conclusão é sempre a do dispositivo em campo, capturada no
       momento da finalização — nunca calculada a partir de um servidor.

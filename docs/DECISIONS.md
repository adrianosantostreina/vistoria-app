# Decisões do projeto

Memória do harness. Registra decisão, data e motivo.

## SQLite local, sem backend por enquanto

Data: 2026-09. O app precisa funcionar sem sinal desde o primeiro minuto —
não faz sentido montar sincronização antes de o núcleo local existir e estar
testado. `expo-sqlite` guarda vistoria/item_vistoria localmente; cliente e
modelo chegam como referência semeada (`db/seed.ts`), simulando o que um dia
virá sincronizado do escritório.

## Lógica de domínio duplicada do vistoria-web, de propósito

Data: 2026-09. `services/vistorias.ts` e `services/erros.ts` são quase
idênticos aos do vistoria-web. Não é descuido — é o ponto de partida
deliberado. Extrair para um pacote compartilhado é trabalho de um capítulo
à parte: fazer isso cedo demais esconderia o motivo real de compartilhar
(a mesma regra sendo mantida duas vezes) atrás de uma abstração prematura.

## Peer dependencies de teste fora do controle do expo install

Data: 2026-09. `npx expo install` resolve versão compatível de pacotes que
o Expo conhece (`expo-sqlite`, `expo-image-picker` etc.) — mas
`@react-native/jest-preset`, `react-test-renderer` e
`@testing-library/react-native` não estão nessa lista. Instalados via
`npm install -D` puro, o npm resolveu a versão mais nova disponível
(`@react-native/jest-preset@0.87.1`), incompatível com o `react-native`
pinado pelo Expo (`0.86.3`) — os testes quebravam na configuração do Jest,
antes mesmo de rodar. Corrigido fixando a versão exata do preset igual à do
`react-native` do projeto. Lição registrada em `AGENTS.md` do próprio
projeto (seção Commands): pacotes de teste também merecem checagem manual
de versão, porque `expo install` não cobre todos.

## db/repositorio.ts não é testável no Jest — e isso é estrutural, não bug

Data: 2026-09. Tentativa real de testar o repositório com
`SQLite.openDatabaseAsync(':memory:')` sob Jest:

```
TypeError: _ExpoSQLite.default.NativeDatabase is not a constructor
```

`expo-sqlite` é binding nativo — só existe dentro do runtime da Expo/React
Native, nunca em Node puro. No vistoria-web, `sql.js` funcionava em
qualquer lugar (Node incluso) porque é WebAssembly; aqui não há esse atalho.

Decisão: `services/vistorias.ts` continua com cobertura total no Jest (é
função pura, nunca toca SQLite — ver `services/vistorias.test.ts`).
`db/repositorio.ts` é verificado rodando o app de verdade no emulador, não
por teste automatizado — não existe teste substituto até introduzir uma
ferramenta de teste de instrumentação (Detox, Maestro), fora de escopo por
ora.

## Seed violava a própria DM-02

Data: 2026-09. `seed.ts` marcava "Estrutura de apoio" como `conforme` mas
inseria `foto_uri = NULL` para todos os itens, obrigatórios inclusive. Como
a semente escreve direto no banco (SQL puro), ela não passa pela validação
de `services/vistorias.ts` — nada impediu um dado inicial que a própria
regra de negócio do app proíbe de existir. Só apareceu testando o fluxo de
finalização de ponta a ponta no emulador: a mensagem "Não finaliza enquanto
faltar foto em: Estrutura de apoio" surgiu para um item que a tela mostrava
como já respondido.

Corrigido dando um `foto_uri` de semente ao item já marcado conforme.
Lição: regra de domínio que só existe na camada de escrita da aplicação não
protege dado que entra por outro caminho — semente, migração, importação.
Se isso importar o suficiente, a defesa correta é um `CHECK` no schema (como
já existe para `situacao` e `status`), não confiar que todo INSERT passa
pelo `services/`.

## Pergunta em aberto: DM-02 garante foto, não classificação

Data: 2026-09. Testando o fluxo completo, finalizei uma vistoria em que
"Calhas e rufos" e "Telhas quebradas" tinham foto mas nunca foram marcados
Conforme/Não conforme (fiquei só tirando a foto, sem tocar nos botões de
situação). A DM-02, como está escrita, permite isso — ela verifica só
`obrigatorio && !fotoUri`, nunca `situacao`. O resultado: uma vistoria
"Finalizada" com "1 de 4 itens avaliados".

Não é bug de código — é o código fazendo exatamente o que a regra descreve.
A pergunta é se a regra está completa: uma vistoria deveria poder finalizar
com item obrigatório fotografado mas sem situação marcada? Não decidido
aqui — precisa de quem é dono do domínio (o padrão do livro: regra de
negócio se registra quando alguém que conhece o negócio confirma, não
quando o agente acha que devia ser diferente).

## Imutabilidade (DM-01) verificada no banco, não só na tela

Data: 2026-09. Depois de finalizar, tentei tocar em "Conforme" num item da
vistoria já finalizada. A tela não reagiu — esperado, `finalizada` desliga
o `onPress`. Para confirmar que não era só a UI que parecia travada, puxei
o `.db` de dentro do emulador (`adb exec-out run-as ... cat`) e consultei
com sqlite3 local: `situacao` continuava `pendente`, sem mudança nenhuma.
DM-01 se sustenta na escrita, não só na aparência.

## cameraPermission em app.json não muda nada no Android

Data: 2026-09. `expo-image-picker` aceita `cameraPermission` no config
plugin com um texto em português. Testado com `npx expo prebuild --clean` e
o diálogo de permissão continuou em inglês, gerado pelo sistema
("Allow vistoria-app to take pictures and record video?"). Fonte: docs
oficiais — a opção só afeta `NSCameraUsageDescription` no iOS; no Android
não existe hook para customizar o texto do diálogo de permissão, o SO
sempre usa o próprio texto. A chave continua em `app.json` porque tem efeito
real no iOS; não é um ajuste pendente para o Android.

## Regra de domínio extraída para vistoria-dominio

Data: 2026-09. `services/vistorias.ts` e `services/erros.ts` — deixados de
propósito duplicados até aqui — saem deste projeto. As funções e classes
agora vêm de `vistoria-dominio`
(github.com/adrianosantostreina/vistoria-dominio), instalado via
`npm install github:adrianosantostreina/vistoria-dominio`. A duplicação de
campo (`fotoUri` aqui, `fotoUrl` no vistoria-web) que motivou a extração
está registrada no `DECISIONS.md` do próprio pacote compartilhado.

**A expectativa era encontrar atrito de resolução de módulo** — Node,
Vite e Metro cada um com seu próprio algoritmo de resolver `node_modules`.
Não apareceu nenhum: `tsc --noEmit`, `jest` e o bundle real do Metro
(`npx expo start --android`, 1444 módulos, sem erro) passaram de primeira.
Explicação provável: o pacote é JavaScript e tipos puros, sem nenhuma API
específica de plataforma — exatamente o tipo de código que os três
resolvedores tratam da mesma forma. O atrito real desta extração não veio
de bundler nenhum; veio de nomenclatura divergente que só apareceu
comparando os dois projetos lado a lado, nenhum teste teria acusado
sozinho.

## Peças do harness adiadas (candidatos)

- Sincronização com o backend do escritório — só depois que o app local
  estiver estável e revisado.

## Regras da casa extraídas para vistoria-harness

A auditoria que precedeu a extração achou, neste projeto: AR-01 mandando a
regra de negócio para `services/`, pasta que não guarda regra nenhuma desde
a extração do `vistoria-dominio`; AR-02 com significado diferente do web; e
nenhum hook — o `npm run check` dependia de o agente lembrar.

A Constitution e as regras comuns agora vêm do repositório vistoria-harness,
importado pelo `CLAUDE.md`. O `AGENTS.md` recebe só um ponteiro em texto,
porque não tem importação. O app ganhou o hook Stop da casa — o mesmo do
web —, que só roda o check quando há mudança no Git, porque aqui o check
leva cerca de 22 segundos.

Achados ainda pendentes, registrados para não se perderem:
- `@react-native/jest-preset` está como `^0.86.3` no package.json, apesar
  da entrada acima dizer que a versão foi fixada; só o lockfile segura 0.86.3.
- A lição sobre pacotes de teste não chegou à seção Commands do `AGENTS.md`.
- O `AGENTS.md` manda usar sempre `expo install`, mas `vistoria-dominio` e os
  pacotes de teste entraram por `npm install`; a exceção não está escrita.

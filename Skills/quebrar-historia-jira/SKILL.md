---
name: quebrar-historia-jira
description: Quebra uma história do Jira em tarefas pequenas, uma PR pequena cada (poucos arquivos para revisar), confere se as tarefas cobrem a história inteira e depois escreve as descrições prontas para colar no Jira. Use quando o Lucas mandar uma história (texto ou print) e/ou as tarefas que ele criou, ou disser "quebra essa história", "cria as tasks", "revisa as tarefas do Jira", "escreve as descrições das tarefas" ou "isso cobre a história?". Também classifica cada tarefa pelo Termo de Referência da CET (códigos H1, A1, B1, F1, T1, D1, D2 e complexidade) para cobrar todas as UST que a história de fato tem, e revisa o repositório atrás de trabalho já feito ou cobrável que ainda não virou tarefa.
---

# Quebrar história do Jira em tarefas

O objetivo é **PR pequena**: cada tarefa vira uma PR que se revisa de uma vez, sem chegar perto de 30
arquivos alterados. Mais tarefas pequenas é melhor do que poucas grandes.

> **Nunca sugira juntar tarefas para ter menos tarefas.** "Quebrar bem" quer dizer tarefas *menores*, não
> *menos* tarefas. Juntar só se uma delas não compila nem funciona sozinha.

O segundo objetivo é **cobrar da CET tudo o que a história tem de verdade**. O Termo de Referência (TR) paga
cada **código** (H1, A1, B1, F1, T1, D1, D2) **uma vez por história**, vezes o fator de complexidade. Antes de
começar, leia [tr-cet.md](tr-cet.md): o catálogo, os campos do Jira e os erros que fizeram o MDC perder UST.
Maximizar é não deixar código real de fora e classificar certo para não ter glosa. **Nunca** é inventar
trabalho ou cobrar a mesma entrega duas vezes.

O terceiro objetivo, que vale tanto quanto o segundo, é **garantir que tudo o que a história pede seja
entregue**. Cobrar sem entregar é o pior cenário: a CET recusa o aceite da história, cai o IBE da sprint e
a medição inteira perde credibilidade (no MDC, a seção "Medições do contrato" da MDC-76 estava nos
critérios e não existia no código). Por isso:
- **Toda regra, critério de aceite e item do protótipo tem uma tarefa responsável**, com o critério escrito
  nos critérios de aceite dela. Nada fica "implícito" ou "de alguém".
- Monte a **matriz de cobertura** na parada 1 (critério → tarefa) e não feche a lista com linha vazia.
- O que não vai ser entregue nesta história (mudou de sprint, depende de API da CET, entregue sobre mock)
  fica **escrito e combinado com o PO**, não esquecido: avise o Lucas para registrar no termo de encerramento.
- Na revisão do repositório, confira **critério por critério** se o que está como "já feita" faz mesmo o que
  a história pede, e não só algo parecido.

O fluxo tem três paradas. Não pule para a próxima sem o Lucas confirmar.

## 0. Juntar o que precisa (sem questionário)

Ele manda a história (descrição, regras, critérios de aceite, às vezes protótipo) e, se já existirem, as
tarefas criadas (número + título). Pode vir em texto ou print.

- **Não abra com uma lista de perguntas.** Trabalhe com o que veio. Dúvida que bloqueia vai no fim da
  resposta, no máximo 3, e o resto vira premissa escrita ("considerei que...").
- **Leia a história primeiro**: descrição, anexos (protótipos) e os prints que o Lucas mandar.
- **Depois revise o repositório do projeto** (só leitura; nada de editar, commitar ou mexer em branch). Desde
  01/12/2026 isso faz parte da skill, a pedido do Lucas. O repositório é a pasta do projeto aberta na sessão
  (no TERMAL, `cetsp-indicadores-termal`); se não estiver aberta, pergunte o caminho. Procure:
  - o que a história pede e **já existe** no código (vira tarefa "já feita" com o commit/PR);
  - trabalho feito com a chave de **outra** história ou adiantado de uma história futura
    (`git log --all --grep "<chave>"`, `git log --all --oneline -- <pasta>`);
  - migrations, decisões de arquitetura (padrões, bibliotecas novas, abstrações) e testes que o
    trabalho da história gerou e que ainda não têm tarefa: são os códigos D1/D2, A1 e T1 que mais ficaram
    de fora no MDC.
  *Por quê da mudança:* em 30/11/2026 o Lucas tinha pedido para não olhar o código sem ser pedido. Em
  01/12/2026 ele pediu que a revisão do repositório entrasse na skill, para achar o que o TR permite cobrar.
  Continue sem alterar nada no repositório.
- **Peça o contexto visual quando a história for confusa.** Um print da tela inteira (onde a seção fica,
  como se chega nela) ou o arquivo de exemplo (PDF gerado) resolve mais dúvida do que três perguntas.
- Se o projeto tem nota em `Projetos/` no vault MegaBrain (o vault fica em `~/.claude/megabrain`; se o atalho
  não existir, ache como em `registrar-no-cerebro`), leia: ela diz as camadas e o fluxo do contrato.

## 1. Revisar a cobertura e a quebra (parada 1)

Responda nesta ordem:

**Cobertura (garantia de entrega).** Monte a matriz: cada regra de negócio, cada critério de aceite e cada
item do protótipo, com a tarefa que entrega e o estado ("a fazer", "já feita (PR #49)", "ajustar",
"combinar com o PO"). Destaque o que **falta** ou está **coberto pela metade**, citando a regra
("regra 2", "critério 4"). A lista só fecha sem nenhuma linha sem tarefa. Os buracos de sempre:
- validação no **backend** do que a tela já bloqueia (perfil, dono do recurso, situação, valor);
- **quem pode**: ter o perfil é diferente de ser o dono daquele contrato/registro;
- mensagens de erro da história que nenhuma tarefa de front mostra;
- estados da tela: carregando (botão desabilitado contra clique duplo), erro, vazio, sessão expirada;
- registro de histórico/auditoria, com texto diferente para primeiro envio e reenvio;
- integração com sistema externo (consultar e/ou enviar) e o que fazer quando ele cai;
- tudo o que o protótipo mostra e a história não exclui explicitamente.

**Códigos do TR.** Diga quais códigos a história tem (ver [tr-cet.md](tr-cet.md)). Para cada código sem
tarefa, olhe na história **e no repositório** se existe trabalho real nele que o time não registrou:
- **H1:** a história foi refinada? Então o H1 vai marcado na própria história. Confira se está.
- **A1:** decisão de arquitetura nova: biblioteca, padrão de tratamento de erros, abstração, integração
  com sistema novo, estratégia de cache/paginação. Título e justificativa próprios desta história.
- **D1 ou D2:** tabela, coluna, situação, índice, histórico, semente. **D1 só** se a história cria o
  modelo base do sistema; acrescentar a um modelo que já existe é **D2**.
- **F1:** mensagem, estado ou exibição que a história pede na tela.
- **B1:** validação que só a tela faz, endpoint que a tela vai precisar, integração, relatório.
- **T1:** falta só por esquecimento: sempre proponha.

Se achar, proponha a tarefa citando a regra ou o commit que sustenta. Se não achar, diga "sem D2: a
história não muda nada no banco". **Nunca invente trabalho para preencher um código.**

**Complexidade.** Para cada código, sugira C1, C2 ou C3 pela tabela do [tr-cet.md](tr-cet.md). Quando
sugerir C2 ou C3, escreva a justificativa (que regra, que sistema externo, que legado), porque ela tem que
ir para a descrição da história.

**Pelo repositório.** Liste o que a revisão do código achou: o que já existe ("já feita"), trabalho
commitado com a chave de outra história, trabalho adiantado de história futura e entregas sobre mock.

**Quebra.** Para cada tarefa grande demais, diga como dividir. Sinais de que está grande:
- o título tem "e" (duas ações);
- mexe em mais de uma frente (back e front juntos);
- tem mais de ~5 critérios de aceite;
- a estimativa passa de ~15 arquivos (ver "Estimar o tamanho");
- mistura **conferir se pode** (validações) com **gravar** (persistência).

**Ajustes.** Títulos que contradizem a história (ex.: "aprovar" quando a história diz que encaminhar não
é aprovar), "criar" o que já existe, front que "persiste", sobreposição entre duas tarefas.

**Lista final** numa tabela, já na ordem de execução:

| # | Tarefa | Código TR | Compl. | Arquivos (estim.) | Depende de |
|---|---|---|---|---|---|
| 181 | [Banco de dados] - Criar a estrutura da assinatura do Gestor | D2 | C1 | ~4 | — |
| nova | [Arquitetura] - Definir a biblioteca de geração de PDF | A1 | C1 | ~3 | — |
| nova | [Backend] - Validar o encaminhamento da medição | B1 | C1 | ~6 | 181 |

Marque as novas como `nova`, as que mudaram como `181 (ajustar título)` ou `181 (D1 → D2)` e as que o código
já entrega como `nova · já feita (PR #49)`. Abaixo da tabela, a conta da história:

`UST: H1 16 ✓ · A1 10 ✓ · B1 21 ✓ · F1 21 ✓ · T1 10 ✓ · D2 4 ✓ = 82 (C1)`

com ✗ e o motivo no código que ficou de fora ("D2 ✗: não mexe no banco"). Se algo ficou de fora por
dúvida, diga quanto vale ("A1 +10 se a CET aceitar a definição do cache como arquitetura").

**Ordem.** Banco → back → front de integração; o front de layout com dados fixos anda em paralelo desde o
início. Testes por último. Diga o que pode andar em paralelo.

Termine perguntando se fecha a lista. **Pare aqui.**

## 2. Escrever as descrições (parada 2)

Só depois de ele fechar a lista. Uma por tarefa, na ordem de execução, todas no mesmo formato, prontas
para colar. É o formato que o time usa no Jira (o mesmo que o Rovo produz), então ele cola sem retrabalho.
Se ele já mandou o print com os números das tarefas, use os números; senão, `MDC-???`.

```markdown
### MDC-174 · [Backend] - Gravar a assinatura do Gestor e mudar a situação

## Resumo
> **Condicional:** só se ... (a pergunta que decide). ← só em tarefa condicional, sempre na primeira linha
> **Já feita:** entregue na PR #49 (commit abc1234). ← ou **Ajustar:** existe desde ..., falta ...
O que a tarefa entrega, em uma ou duas frases de negócio.

## Contexto
Por que a tarefa existe: a regra ou o critério da história que ela cobre, o que já existe no código e
deve ser reaproveitado, e um exemplo concreto quando ajudar (ex.: "saldo R$ 48.000,00 − medição
R$ 9.595,25 = R$ 38.404,75").

## Critérios de aceite
- Comportamento observável, um por linha, com o código HTTP ou o texto exato da mensagem da história.
- Caso de erro: "retorna 422 e não grava nada".
- Testes de unidade desta tarefa entram nesta PR.

## Fora do escopo
- O que parece fazer parte mas é de outra tarefa (com o número dela).

## Depende de
MDC-181 e MDC-182.

## Related resources
- Branch ou PR que já existe para a história (ex.: `feat/mdc-80-visualizar-pdf`). Omita se não houver.
```

- **Entregue cada descrição dentro de um bloco de código ```markdown**, uma por bloco, com o título da
  tarefa fora do bloco. Copiar o texto já formatado do chat perde bullets e títulos no Jira; o markdown
  cru colado no editor do Jira Cloud vira título, bullet e negrito. O título fica fora porque já está no
  campo de título da tarefa. Dentro do bloco, não use outro bloco de código: troque por `código em linha`.
- **Condicional** e **Já feita / Ajustar** vão no topo do Resumo, nunca só no fim: é o que diz a quem pega a
  tarefa se ela pode começar.
- **Fora do escopo** é seção própria, não item de "Outras informações".
- Use um nome só para o sistema externo dentro da mesma tarefa (ex.: "GC" no título e no texto, não
  "GC" num e "CET" no outro).
- Título: `[Frente] - Verbo no infinitivo + o quê`. Frentes: `[Backend]`, `[Frontend]`, `[Banco de dados]`,
  `[Arquitetura]`, `[Testes]`.
- Antes de cada bloco, ao lado do título, diga o que preencher nos campos do Jira:
  `Código TR: B1 – Back-end · Complexidade: C1 · Nº OS: <da sprint>`. Subtarefa sem Código TR obriga quem
  mede a adivinhar pelo título (83 de 99 no MDC estavam assim).
- O título e o texto descrevem **o que de fato foi ou será feito**: nada de "testes de ponta a ponta" se o
  teste é de unidade/integração. Evidência que não bate com o título vira glosa.
- Se houver C2 ou C3, entregue também o parágrafo de justificativa para colar na **descrição da história**.
- **Fora do escopo** segura a PR pequena: sem ele, quem pega a tarefa "aproveita" e vai somando.
- Códigos HTTP e nomes de exceção: use os do projeto (olhe o tratador de exceções). Se não achou, diga
  que é sugestão.
- Tarefa condicional ("só se o encaminhamento precisar chamar o GC") vai marcada como tal, com a pergunta
  que decide.
- No fim, lembre de registrar as dependências com o link **"é bloqueada por"** do Jira.

## 3. Conferir o que foi criado (parada 3)

Se ele mandar o print do Jira depois de criar: confira títulos com texto colado a mais ("...Critérios"),
prefixo sem ` - `, tipo errado do item, tarefa fora da história, e se as condicionais foram decididas.
Confira de novo a matriz de cobertura contra o que foi criado: todo critério da história tem que estar nos
critérios de aceite de alguma subtarefa. Confira também a medição: toda subtarefa com Código TR, Complexidade e Nº OS; H1 marcado na história; D1
só onde nasce o modelo base; A1 sem título repetido de outra história.

## Regras do time

- **O ponto ótimo é a história ter todos os códigos do TR que ela tem de verdade**: H1 na história, e
  subtarefas de A1, B1, F1, T1 e D1/D2. Tabela e valores em [tr-cet.md](tr-cet.md).
  *Por quê:* a CET paga **cada código uma vez por história**, não por tarefa. 20 tarefas B1 contam como
  um B1; um código sem nenhuma tarefa conta 0.
  - **T1 é obrigatório** em toda história, e **H1** em toda história refinada.
  - A1, B1, F1 e D1/D2: tenha uma de cada **quando fizer sentido**. Se a história não tem nada de verdade
    num código, tudo bem ficar sem. **Nunca invente trabalho** para preencher um código.
  - Por isso quebrar um código em várias tarefas é de graça: deixa as PRs menores sem mudar a conta.
- **Uma tarefa de `[Testes]` por história**, cobrindo backend e frontend juntos (fluxo de ponta a ponta e
  integração). Nunca separe testes por frente: a frente Testes conta uma vez de qualquer jeito, e duas
  tarefas só espalham o mesmo trabalho.
- Mesmo assim, **cada tarefa de código leva os próprios testes de unidade** na PR dela. A tarefa de Testes
  fica com o fluxo inteiro, não com o acúmulo dos testes das outras (isso viraria a PR gigante).
- Cada tarefa precisa poder ser mergeada sozinha: compila, os testes passam e não quebra o que existe
  (tela nova ainda sem link no menu, endpoint novo sem ninguém chamando).
- **Tudo o que a história pede vira tarefa, mesmo o que já está pronto no código.** O trabalho é cobrado
  da CET por história, e às vezes o time adianta coisas. Se o código já faz algo que um critério pede, a
  tarefa entra na lista marcada **"já feita"**, com o commit ou a PR que entregou, em vez de sumir. Se está
  feito pela metade, a tarefa entra como "ajustar". Nunca diga "não precisa de tarefa, já existe".

## Como quebrar cada frente

Moldes que costumam dar PRs pequenas. Adapte ao que a história pede.

**Banco de dados**
- Entidade + configuração do EF + migration de uma coisa (uma tabela ou um conjunto de colunas). Sem regra
  de negócio. Semente (seed) separada se for grande.

**Backend**
- Consulta (GET) separada do comando (POST/PUT).
- Validações ("conferir se pode": perfil, dono, situação, saldo) separadas da gravação, quando juntas
  passam do tamanho.
- Gravação: muda o estado e grava, numa transação.
- Histórico/auditoria em tarefa própria, se for outra tabela.
- Integração com sistema externo: um gateway por operação, com o mock para desenvolvimento.

**Frontend**
- Rota + página com layout e dados fixos (não depende do back).
- Integração com a API (gerar o cliente do contrato, ex. Orval, entra aqui), com carregando e erro.
- Cada ação da tela (botão, janela, formulário) numa tarefa.
- Regras de exibição (quem vê o botão, em que situação) junto da ação ou separadas, se forem muitas.
- Mostrar o resultado depois da ação (bloco novo, linha no histórico) sem recarregar a página.
- Molde usado no MDC: **"Criar X com dados fixos"** (layout, mensagens de vazio, validação do formulário)
  e depois **"Integrar X com a API"** (quem vê o quê, carregando, erro, botão desabilitado enquanto envia).
- Busca, filtro, ordenação e paginação de listas pequenas ficam **no front**, sobre a lista que a API
  devolve. Se houver exportação, o front manda os mesmos filtros e o backend filtra de novo para o arquivo.

**Padrões que se repetem**
- **Sistema externo sem definição** (no MDC, o GC e o e-mail): gateway com uma **simulação**; os testes
  nunca chamam o sistema real. O envio real vira "complemento futuro" em "Outras informações".
  Ver a decisão [[2026-11-30 Simular o que o GC ainda não definiu]].
- **Exportação (PDF e Excel):** uma tarefa de Backend que **monta os dados do relatório** (filtros, perfil,
  totais, "Nada para exportar"), uma que gera o PDF e outra que gera o Excel, ambas em cima da primeira.
- **Situação "pendente" que não muda o fluxo** (ex.: pedido de devolução aberto): colunas na própria
  tabela (preenchidas = aberto) em vez de uma situação nova, que bagunça filtros e contagens; o passado
  fica no histórico.

## Estimar o tamanho

Para cada tarefa, liste mentalmente os arquivos que ela cria ou altera, seguindo a estrutura do repositório
(as camadas estão na nota do projeto em `Projetos/`). Se o Lucas pedir para calibrar pelo código, procure
uma funcionalidade parecida já feita e veja quantos arquivos ela mexeu:

```bash
git log --oneline --grep "<palavra da funcionalidade>"
git show --stat <commit>
```

Até ~15 arquivos está bom; acima de ~20, quebre. Arquivo gerado (migration, cliente do Orval,
`routeTree.gen.ts`) conta pouco para a revisão, mas diga que ele entra.

## Se existir ferramenta do Jira na sessão

Se houver um conector do Jira/Atlassian disponível, ofereça criar ou atualizar as tarefas por ele, mas
**só depois da parada 2 e com o OK dele**, mostrando antes a lista exata do que será criado. Sem conector,
entregue o texto para colar.

### Criar pelo conector (o que funcionou no MDC, 30/11/2026)

O Lucas manda só a chave ("MDC-82"). MDC e TERMAL ficam no site `rautaki.atlassian.net`, que só o plugin
`atlassian` (ferramentas `mcp__plugin_atlassian_atlassian__*`) enxerga; o conector "Atlassian MCP" da conta
abre outro site (`rautakitecnologia`, só o projeto SCRUM). Se o plugin pedir login, o Lucas faz pelo `/mcp`.
No TERMAL (01/12/2026): o campo **Complexidade** aceita `"Complexidade": "C1"` em `additional_fields` também
nas subtarefas; não há campo "Código TR", então o código vai em "Outras informações" e no prefixo do título.
O fluxo:

1. **Ler a história**: `getJiraIssue` com os campos `summary`, `description`, `attachment`, `issuelinks`,
   `subtasks` e `responseContentFormat: markdown`.
2. **Ver os protótipos**: `executeRead` com `downloadJiraIssueAttachment` e `{attachmentId}` (**sem**
   `responseFields`, senão volta vazio). Ele devolve um comando `curl` com link que expira logo: rode na
   hora, salvando numa pasta própria do scratchpad, e abra a imagem com o Read.
3. **Propor** (parada 1, tabela com # · tarefa · depende de) e tirar as dúvidas. Explique em português
   simples: "premissa" confundiu; prefira "vou considerar que...".
4. **Criar só com o "pode criar"**: `createJiraIssue` com `issueType: "Subtarefa"`, `parent: <história>` e a
   descrição em markdown. Crie **em lotes, na ordem das dependências**, para já usar as chaves reais
   (MDC-412) no "Depende de" das seguintes. Referência para tarefa ainda não criada: "(tarefa própria)".
   **Preencha também Código TR, Complexidade e Nº OS.** Os IDs `customfield_*` mudam de site para site:
   descubra lendo uma subtarefa que já tenha esses campos (`getJiraIssue` com `view: "full"`) e passe os
   valores em `additional_fields`. Se não conseguir gravar, diga quais ficaram para o Lucas preencher na tela.
5. **Links de bloqueio**: `executeWrite` com `createJiraIssueLink` e
   `{linkType: "Blocks", inwardIssue: <a que bloqueia>, outwardIssue: <a bloqueada>}`. A tarefa de Testes
   fica bloqueada pelas **últimas** da cadeia (as folhas), não por todas. Histórias ligadas entre si:
   `linkType: "Relates"`.
6. **Conferir** com `getJiraIssue` (campo `subtasks`). A busca por JQL demora a mostrar o que acabou de
   ser criado: não confie na contagem dela logo depois.
7. **Fechar** com uma tabela por frente (chaves criadas) e o que ficou para o Lucas.

**Formato da descrição pelo conector** (manda direto, sem bloco de código):

```markdown
### Resumo
### Contexto
### Critérios de aceite
### Fora do escopo
### Depende de
### Outras informações   ← só se houver (decisão, pendência, "conferir com o time")
### Protótipo            ← só a legenda em itálico; o Lucas cola o print
```

**O que não funciona no conector**
- **Imagem:** subir print (`uploadAttachmentToJiraIssue` + imagem na descrição) aparece como
  "Visualização indisponível" para quem abre a tarefa. Não suba: deixe a legenda e o Lucas cola o print.
- **Apagar anexo:** não existe operação para isso; anexo errado o Lucas apaga na tela.
- O responsável padrão das subtarefas criadas não é o Lucas; não mude sem ele pedir.
- **Editar a descrição** com `editJiraIssue` troca o responsável para o Lucas (visto em 30/11/2026 na
  TERMAL-199 e na 202). Depois de editar, confira o responsável e avise o Lucas se mudou.

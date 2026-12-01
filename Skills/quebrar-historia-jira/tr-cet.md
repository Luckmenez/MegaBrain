# Termo de Referência da CET (TR): como as tarefas viram UST

Fonte: Anexo C do TR do PE 031/2025, que vale para os contratos com a CET (MDC, TERMAL e os próximos).
O que está aqui veio da avaliação de UST de novembro de 2026 do Space MDC (planilha "Medicao de Contratos.xlsx",
30/11/2026). Quando o Lucas mandar um TR ou uma planilha nova, atualize este arquivo.

## A regra que manda em tudo

- Cada **código** do catálogo é pago **uma vez por história**, não por tarefa. Dez subtarefas B1 na mesma
  história contam como um B1.
- O valor do código é multiplicado pelo **maior fator de complexidade** entre as subtarefas daquele código
  na história.
- Então o ganho vem de **cobrir todos os códigos que a história de fato tem**, e não de criar mais tarefas
  do mesmo código. Quebrar um código em várias tarefas não muda a conta: só deixa as PRs menores.
- A decisão final sobre a UST e o fator é da CET (TR, item 5.2.1.8; Anexo C, item 2.2). Por isso cada
  código precisa de **evidência** (commit, PR, migration, teste) que aguente a conferência.

## Catálogo (Anexo C)

| Código | Item | O que é | UST | Prefixo do título |
|---|---|---|---|---|
| H1 | 11 | Entendimento, refinamento, escrita e validação da história | 16 | registrado na **própria história** |
| A1 | 12 | Definições de arquitetura | 10 | `[Arquitetura]` |
| B1 | 16 | Back-end de uma história (operações, autorização, relatórios, validação, integrações, serviços) | 21 | `[Backend]` |
| F1 | 17 | Front-end de uma história (telas, validações) | 21 | `[Frontend]` |
| T1 | 18 | Testes automatizados (unitários, de integração, e2e) | 10 | `[Testes]` |
| D1 | 21 | Modelagem de dados: modelo **base/inicial** | 10 | `[Banco de dados]` |
| D2 | 22 | Modelagem de dados: **evolução** do modelo para uma história | 4 | `[Banco de dados]` |

Máximo de uma história C1 com tudo: H1 16 + A1 10 + B1 21 + F1 21 + T1 10 + D2 4 = **82 UST**
(ou 88 com D1 no lugar de D2, só na história que cria o modelo base).

Fora do Jira (não entra nas subtarefas, só lembrar o Lucas): **L1** (liderança ágil, 10 UST por semana de
sprint) e **encontros e ritos** (1 UST por hora de reunião por participante), itens 1 a 10 do Anexo C.

## Fator de complexidade (Anexo C, item 2, Tabela 1)

| Nível | Fator | Quando |
|---|---|---|
| C1 | 1,0 | Regras simples, pouca interação com outros sistemas ou bancos, pouco legado |
| C2 | 1,5 | Mais regras de negócio e técnicas, mais interação com outros sistemas ou bancos, mais legado |
| C3 | 2,0 | Requisitos complexos, muita interação com outros sistemas, legado que pede estratégia avançada |

C2 e C3 só passam com **justificativa escrita na história** (Anexo C, item 2.1). Exemplo aceito no MDC:
B1 C2 nas histórias de PDF e Excel (MDC-80 e MDC-81), com a justificativa na descrição.

## Campos do Jira que a medição lê

Toda subtarefa precisa de:
- **Código TR** (ex.: `B1 – Back-end`). Sem ele, quem mede tem que adivinhar pelo prefixo do título, e isso
  abre espaço para glosa. Na Sprint 2 do MDC, 83 de 99 subtarefas estavam sem código.
- **Nº OS** da sprint (a OS da sprint em que a história é concluída).
- **Complexidade** (C1, C2 ou C3).

O H1 é marcado na **própria história**, não numa subtarefa.

## Como maximizar sem risco (o que deu certo e o que deu errado no MDC)

O que fazia faltar UST:
- **Código faltando na história.** MDC-67 não tinha tarefa de dados, mas a migration criou 5 tabelas: era
  D2 (+4). Também tinha uma definição de arquitetura (catálogo de erros, tratador de exceções de banco,
  abstração de arquivos) sem tarefa: era A1 (+10). Sempre procure esses dois no código.
- **H1 não registrado.** As 6 histórias da Sprint 2 ficaram sem H1 (96 UST fora de novembro). Toda
  história refinada leva H1.
- **Trabalho commitado com a chave de outra subtarefa.** O PR #24 usou a chave MDC-144 (história de outubro)
  para regras da MDC-69 (novembro). O trabalho tem que estar na subtarefa da história certa, na sprint certa.
- **Trabalho adiantado de uma história futura.** A devolução da MDC-71 foi feita na Sprint 2. Ela conta quando
  a MDC-71 for concluída: crie a subtarefa nela marcada como "já feita".

O que dava glosa (perder UST na conferência):
- **D1 usado para evolução.** Adicionar coluna em tabela que já existe é D2 (4), não D1 (10). D1 só na
  história que cria o modelo base. Classificar errado custa a credibilidade da medição inteira.
- **A1 repetido com o mesmo título em duas histórias.** Se as duas histórias tiverem decisão de arquitetura
  de verdade, cada uma leva título e justificativa próprios (ex.: "PDFsharp, MigraDoc e fonte embutida" numa,
  "ClosedXML" na outra). Se for a mesma decisão, vale uma vez só.
- **Título prometendo o que não foi feito.** "Testes de ponta a ponta" sem teste e2e no repositório. O T1
  continua valendo, mas a evidência não bate com o título: escreva o que de fato foi testado.
- **Critério da história sem evidência no código.** Risco de aceite parcial e de cair o IBE da sprint.
- **Integração entregue sobre mock.** Registre na OS que depende da API da CET.

Entregar tudo o que foi cobrado:
- A UST só se sustenta se a história for **aceita**. Critério sem entrega é risco de aceite parcial, de
  redutor no IBE e de glosa do que foi cobrado. Maximizar os códigos e garantir a entrega andam juntos:
  todo critério da história tem tarefa, e toda tarefa cobrada tem entrega real.

Nunca:
- inventar trabalho para ganhar um código. Cada código cobrado aponta para algo real no código (commit, PR,
  migration, teste) ou para algo que a história de fato pede;
- cobrar duas vezes a mesma entrega em histórias diferentes.

## IBE (índice de entrega da sprint)

A partir de 80% dos itens planejados concluídos na sprint, não há redutor (TR, item 7.1.1). Item que passa
de uma sprint para outra conta na sprint em que é concluído.

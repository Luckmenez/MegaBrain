---
tipo: conceito
area: Arquitetura
projetos: [cetsp-indicadores-termal]
criado: 2026-12-14
origem: claude
revisado: false
---
# Modelo estrela (data warehouse)

## O que é
Um jeito de organizar um banco para **analisar** (somar, comparar, tirar média de muitos dados), e não para
**operar** (cadastrar e alterar um registro por vez). Os números medidos ficam numa tabela de **fato** no meio, e
o contexto que descreve esses números fica em tabelas de **dimensão** em volta, como as pontas de uma estrela.

```text
                 DimVia
                   |
DimData ── FatoLentidaoVia ── DimHorario
```

- **Fato:** uma linha por acontecimento medido. Só chaves inteiras e medidas (km de lentidão, velocidade,
  atraso). Nenhum texto. É a tabela gigante.
- **Dimensão:** uma linha por "coisa" descrita, com todos os detalhes dela. A `DimData` tem uma linha por dia
  (dia da semana, dia útil, feriado, rodízio suspenso); 7 anos dão uns 2.500 dias. Tabelas pequenas.

## Por que existe / que problema resolve
Se cada linha de lentidão carregasse "terça, dia útil, não é feriado, Av. 23 de Maio", o mesmo texto seria
gravado milhões de vezes, e descobrir depois que um dia foi feriado obrigaria a alterar milhões de linhas. Na
estrela, isso muda em **uma** linha da `DimData`, e todas as medições daquele dia passam a "saber".

E qualquer pergunta vira filtro: "atraso médio no pico da tarde das sextas úteis de 2024" é um `WHERE` nas
dimensões pequenas, e só depois o banco vai à fato, só nas datas e horários que sobraram.

### Formato largo (planilha) x formato longo (estrela)
A CET guarda as `Fato_Wz*` com **uma linha por via e dia e 48 colunas de horário** (`H0000` ... `H2330`). Na
estrela, **cada horário vira uma linha**: o dado é o mesmo, só girado.

| Formato da CET | Estrela |
|---|---|
| `812 · 15/03/2024 · H1730 = 540` | `DataKey 20240315 · HorarioKey 35 · ViaKey 1 · AtrasoEmSegundos 540` |
| 3 tabelas (lentidão, velocidade, atraso) | 1 fato com as 3 medidas, porque são do mesmo momento |
| "pico da tarde" = escrever `H1700 + H1730 + H1800` na mão | `WHERE h.FaixaDoDia = 'Pico da tarde'` |
| dia útil e feriado calculados ou buscados em outra tabela | colunas da `DimData` |

O formato largo é ótimo para **mostrar um dia** de uma via (uma linha só). O longo é melhor para **perguntar
sobre muitos dias**.

### Por que fica rápido
Girar para linhas sozinho deixa a tabela 48 vezes maior. O ganho vem da combinação:
- **Columnstore** (SQL Server): guarda cada coluna separada e comprimida, lê só as colunas que a consulta usa e
  processa em lotes. Números repetidos comprimem muito, então as linhas a mais pesam pouco.
- **Filtro nas dimensões primeiro:** o trabalho de decidir quais dias contam acontece nas tabelas pequenas.
- **Partição por mês:** uma consulta de março nem abre os outros meses.
- **Só guardar o que tem valor:** às 3h quase nenhuma via tem lentidão; essas linhas nem são gravadas.

## Como aparece no código
Ainda não existe: é o estudo de [[2026-12-13 Preparar o banco do Termal como data warehouse]]. Mas a
`IndiceDeLentidao` do [[cetsp-indicadores-termal]] **já é longa**: chave `Data + Horario`, uma linha por horário
(`api/src/Cet.IndicadoresTermal.Infra/DataAccess/Configuracoes/IndiceDeLentidaoConfiguracao.cs`). Quem monta as
48 posições do dia é o C#, no repositório (`ITermalRepositorio.LerValoresAsync` devolve um `double?[]` por dia).

## Pontos de atenção
- **Zero x não carregado.** Se a fato só guarda linha quando há valor, "sem linha" pode ser zero ou dado que
  nunca chegou. A regra: dia carregado (a tabela de controle de carga diz até onde) e sem linha = 0; dia não
  carregado = `null`. A consulta parte de `DimData CROSS JOIN DimHorario` e faz `LEFT JOIN` na fato, para todos
  os 48 horários aparecerem.
- **Fato pequena guarda tudo.** A fato por região (48 linhas por dia, ~17,5 mil por ano) guarda os 48 horários
  com zero incluído: a Tabela termal precisa das 3h e não há o que economizar. Só a fato por via é esparsa.
- Não acelera "me dá o registro 123": para isso o modelo de operação (normalizado, com índice comum) basta.
- "SQL" é a linguagem; quase todo DW fala SQL. A escolha real é o **motor**, e o modelo estrela vai junto se um
  dia o motor mudar.

## Com minhas palavras
_(escrito por mim, não pelo Claude)_

## Relacionados
- [[2026-12-13 Preparar o banco do Termal como data warehouse]]
- [[CQRS]]
- [[Repository Pattern]]
- [[cetsp-indicadores-termal]]

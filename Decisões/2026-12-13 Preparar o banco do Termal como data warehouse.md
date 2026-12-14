---
tipo: decisao
projeto: cetsp-indicadores-termal
data: 2026-12-13
status: proposta
origem: claude
revisado: false
---
# Preparar o banco do Termal como data warehouse

## Contexto
A CET ainda não aprovou um data warehouse, mas os devs dela querem o banco do Termal preparado para isso. Um dev
da CET mandou um estudo por e-mail com as tabelas que gostaria de ver conciliadas do nosso lado: as
`Fato_WzLentidoes`, `Fato_WzVelocidades` e `Fato_WzVelocidadesAtrasos` (formato largo, 48 colunas de horário, job
às 02:00), `wzJams`, `WzStreets`, `WzRegioesFechamento`, `WzVias`, `WzVisoes`, `WzGrupos`, `WzCriterios`,
`Rodizio.Suspensao` e `Rodizio.Usuario`. Falava também num banco `dw_op` para BI, numa API GraphQL e em trazer
ocorrências e chuvas depois.

Pontos que fixam o problema:
- **A CET é a escrita e a fonte da verdade** (o "banco fato"); o banco do Termal é o **lado de leitura**, com os
  mesmos dados. É [[CQRS]] entre sistemas, não dentro do código.
- Os dados vão de **2019** até hoje e crescem. O ETL da CET fecha a cada 30 minutos.
- O sistema é **da CET**: a Rautaki constrói e entrega. Por isso falamos "banco do Termal", não "nosso banco".
- O `dw_op` era só parte do estudo: o DW otimizado seria feito por nós, dentro do Indicadores e Termal.

## Opções consideradas
1. **Copiar as tabelas da CET como estão** e, depois, montar um terceiro banco otimizado (`dw_op`).
2. **O banco do Termal já ser o lado de leitura no formato de DW**: fatos e dimensões num
   [[Modelo estrela (data warehouse)|modelo estrela]], separados em schemas no mesmo banco.
3. **Outro motor de DW** (Fabric, Snowflake, BigQuery, ClickHouse).

## Decisão e porquê
Proposta: **opção 2, no SQL Server.**
- Uma cópia fiel seguida de um terceiro banco é fazer o trabalho duas vezes. Converter já na entrada deixa um
  banco só, e as telas novas (Corredores e grupos) usam o mesmo modelo, aprovado o DW ou não.
- SQL Server porque a CET já roda e mantém, os dados já estão nele, e o volume (centenas de milhões de linhas na
  fato por via) cabe com columnstore. Outro motor só se: as telas seguirem lentas com columnstore, a CET quiser
  guardar a `wzJams` bruta (bilhões de linhas) ou muitos usuários fizerem BI livre ao mesmo tempo.

Como ficaria:
- **Três schemas no banco do Termal:** `staging` (dado cru, como chegou; as linhas saem depois de uma janela
  curta), `dw` (fatos e dimensões, pode ser apagado e recarregado da CET) e `app` (o que só nasce no Termal:
  configurações, sessões, datas atípicas da tela, controle de carga; precisa de backup próprio).
- **Fatos:** `FatoLentidaoVia` (as três `Fato_Wz*` viram uma, uma linha por via, data e horário, só onde houve
  lentidão; columnstore e partição por mês) e `FatoLentidaoRegiao` (a `IndiceDeLentidao` de hoje, com os 48
  horários). **Dimensões:** `DimData`, `DimHorario`, `DimVia`, `DimVisao`, `DimGrupo`, mais a regra
  `CriterioDoGrupo` com vigência (`ValidoDe`/`ValidoAte`).
- **Entrada:** a coleta de 5 em 5 minutos e a fila que já existem, mais um ETL dos dados por via (views só de
  leitura ou WazeApi) e a carga do histórico por CSV mensal. Tudo passa por: extrair, gravar em staging, validar
  e fazer `MERGE` no `dw` (rodar duas vezes não duplica), registrar até onde carregou.
- **Worker:** tudo o que roda sozinho sai da API para um projeto Worker novo na mesma solução, com os mesmos
  projetos Aplicacao, Dominio e Infra. A API passa a só atender as telas.
- **GraphQL fica como ideia.** Se for adotado, **substitui** a REST: continua uma API só, e a camada de dados do
  front é refeita. Não haverá dois endpoints para a mesma coisa.

Material:
- Roteiro para defender a proposta na conversa com a CET: [[2026-12-14 Defesa do modelo estrela]]
- Doc com o estudo completo, tabelas e perguntas para a CET: https://claude.ai/artifact/SuYpqxxzvS2p3gfuCgyy7x
- Board no Miro (arquitetura de hoje e prevista, execução do Worker, modelo estrela, exemplo CET x estrela):
  https://miro.com/app/board/uXjVEDIjHx4=/

## Consequências
- As três primeiras etapas não dependem da CET: criar os schemas e a `DimData`/`DimHorario`, trocar a
  `IndiceDeLentidao` pela `FatoLentidaoRegiao` (só o repositório muda) e mover a busca para o Worker com staging.
- A fato por via e o histórico dependem da CET: volume das `Fato_Wz*`, views ou API, exportação em CSV, o script
  do estudo dela, o nível do Waze na `wzJams` e o histórico dos critérios.
- A staging é exagero só para o índice por região; ela se paga na fato por via e na carga do histórico.
- Columnstore e partição entram como SQL dentro das migrations (`migrationBuilder.Sql`). As somas pesadas podem
  precisar de SQL escrito à mão no repositório, mas só vale medir quando a fato existir.

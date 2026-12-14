---
origem: claude
revisado: false
tipo: projeto
repo: https://github.com/RautakiTecnologia/cetsp-indicadores-termal
pasta: ~/dev/cet/cetsp-indicadores-termal
status: ativo
---
# cetsp-indicadores-termal

## O que é
Um **"BI de trânsito"** para a CET (trabalho). Hoje os funcionários da CET respondem perguntas sobre trânsito
juntando um monte de planilhas de Excel. Por exemplo:

- "Qual foi o volume no fim do ano passado?", para prever o deste fim de ano.
- "Qual foi a lentidão total do mês anterior?", para passar à imprensa.

O sistema junta esses dados num lugar só, padronizados, e mostra os indicadores de um jeito mais fácil de ler e
de explorar. As telas prontas também **exportam** em Excel, JPG e PDF (ver [[#Exportar]]).

### De onde vêm os dados
Da **CET**. Por trás, a CET tira esses dados do Waze, mas o sistema consome só a CET, nunca o Waze direto.
A medida principal é **km de lentidão** (quantos quilômetros de trânsito havia naquele horário).

> **Momento atual (11/12/2026, último merge na `develop`, PR #137):** quatro telas funcionam com dados reais:
> **Tabela termal**, **Comparativos** (Gráfico diário e Comparação semanal), **Datas atípicas** e
> **Configurações**. As três primeiras exportam (Excel; e JPG e PDF onde há tabela ou gráfico). As datas atípicas
> agora ficam **no banco** e são editáveis, e as contas leem de lá. As outras telas do menu ainda só têm o
> cabeçalho. Tudo já está na `develop`: ver [[#Branches e PRs]]. O protótipo é uma referência viva: código e
> protótipo vão sendo ajustados juntos, então podem não bater 100%.

### O Termal do framework (PR 18)
O mesmo produto existe no `rautaki-framework-trafego` (módulo `waze`, PR 18), a versão que a Rautaki vende a
outras empresas. A da CET é **isolada** e não pode depender de nada da Rautaki. Por isso o **domínio** (as regras)
foi copiado e o resto é reescrito: ver [[2026-11-23 Copiar o domínio do Termal do framework]].

Vale ler antes de mexer na busca de dados:
- `docs/PLANEJAMENTO-CET-SP-TERMAL.md` (no framework): como a API da CET funciona, de onde vem cada aba das
  planilhas e as dúvidas em aberto com a CET.
- **WazeApi da CET:** lentidão já fechada em janelas de 30 minutos, desde 07/01/2019. O rótulo é o **fim** da
  janela ("08:00" = 07:30–08:00), os números vêm como texto e requisição sem corpo precisa de `Content-Length: 0`.
- **A homologação da WazeApi aponta para o banco de produção da CET:** nada de chamar em rajada, e os testes
  automáticos nunca chamam a CET.

### Como os dados chegam
A tela **sempre lê do nosso banco**; a CET só alimenta o banco. Ver [[Repository Pattern]] e [[Gateway]].

```text
                       ┌─ busca de 5 em 5 min (hoje e ontem) ─┐
API da CET (WazeApi) ──┤                                      ├──► IndiceDeLentidao ──► ITermalRepositorio ──► tela
                       └─ fila dos dias anteriores ───────────┘
                              ▲
             a tela pede um período ──► dias que faltam entram em DiaPedidoNaCet
```

Os dois são [[Serviço em segundo plano (BackgroundService)|serviços em segundo plano]] dentro da própria API:
**continuam rodando com a aba fechada** ou o computador de quem usa desligado. Há um terceiro, que não fala com a
CET: a **carga das datas atípicas** (ver [[#Datas atípicas]]).

**1. Busca de 5 em 5 minutos** (`ColetarIndiceDoTermalUseCase`), a cada ciclo:
- o **último período fechado**; se faltar período antes dele (primeira busca, CET fora do ar), relê o dia
  inteiro, no máximo hoje e ontem;
- o **período em formação**, gravado como **provisório** (as contas só usam os fechados);
- uma vez por dia, **depois da 01:00**, relê o dia anterior inteiro, porque a CET ainda ajusta valores.
- Se a API ficou parada **mais de um dia**, os dias do meio vão para a fila (inclusive o que parou pela metade).

**2. Fila dos dias anteriores** (sob demanda): ver [[2026-11-24 Buscar os dias anteriores por uma fila no banco]].
- A tela pede um período: a API **responde na hora** com o que tem e põe na fila os dias que faltam (o período e os
  12 meses da escala de cores). A resposta traz `diasCarregando`, e a tela mostra "Buscando N dias na CET".
- O serviço pega **um dia por vez**, busca o dia inteiro, grava e marca `BuscadoEm`. A linha **não sai da
  tabela**: é ela que impede um dia vazio (204 da CET) de voltar para a fila.
- Ordem: quem falhou menos, depois o **pedido mais recente** (o ano que abri por último), depois o dia mais recente.
- **Desiste depois de 3 falhas** (`DesistidoEm`, com o motivo em `UltimaFalha`): um dia com defeito prendia a fila
  e o aviso da tela para sempre.
- Hoje e ontem nunca entram na fila: são da busca de 5 em 5 minutos (assim os dois nunca gravam o mesmo dia).
- **Os Comparativos também usam a fila** (TERMAL-199): pedem só os dias que a conta usa (o dia, o mesmo dia da
  semana nas semanas da referência, o ano anterior e o ano dos limites), com a mesma tela "Buscando N dias na CET".
  Os meses que a conta dos limites descarta (janeiro, fevereiro e julho) não são pedidos.

**Tempos** (quase todos no `appsettings.json`, seção `Termal`):

| O quê | Tempo |
|---|---|
| Busca de 5 em 5 minutos | 5 min (`Coleta:IntervaloEmMinutos`) |
| Pausa entre dois dias da fila | 10 s (`DiasAnteriores:IntervaloEmSegundos`) |
| Pausa depois de uma falha da CET | 5 min (`DiasAnteriores:PausaAposFalhaEmMinutos`) |
| Falhas até desistir de um dia | 3 (no código) |
| Espera máxima por resposta da CET | 40 s (`WazeApi:TempoLimiteEmSegundos`) |
| Tela, com dias na fila / sem | 10 s / 5 min (pausa com a aba em segundo plano) |

Na prática: 2 a 3 dias por minuto, cerca de **2 horas para um ano**.

**Lições do teste real:**
- **A CET pula períodos:** o domingo 22/11/2026 veio com 43 dos 48. Dia com buraco é normal.
- **Qual leitura vale:** o índice do dia fica 5 min em cache na CET e o último fechamento, 3. O último fechamento é
  gravado por último, para valer sobre o dia.
- **Tempos medidos:** último fechamento 0,25 s; período em formação 0,95 s; dia inteiro 6,6 s (0,06 s em cache).
- **Um dia que falha sempre:** 09/12/2025 falhou 15 vezes seguidas, motivo ainda desconhecido. Foi o que
  levou à regra das 3 falhas.
- **Os User Secrets vazavam para os testes:** o teste de integração sobe a API em Development e lia os segredos de
  quem roda. Com a simulação desligada, os testes chamavam a CET. Agora o `ApiDeTeste` força a simulação.

## A Tabela termal (tela inicial)
Uma grande tabela de **km de lentidão por dia e por meia hora**. Chama "termal" porque funciona como um mapa
de calor: o fundo da célula vai do **verde** (pouco trânsito) ao **amarelo**, **laranja** e **vermelho** (muito
trânsito), e fica **branco** (escuro no tema escuro) quando a CET não mediu aquele horário. As cores dependem de
**três cortes** em km (ver [[#Configurações]]): automáticos (percentis 50, 75 e 90 da faixa nos últimos 12 meses,
regra G8) ou manuais. A conta das cores fica em `web/src/lib/escala-termal.ts`.

```text
                       00:00 ... │ 06:00 ... 20:00 │ ... 23:30 │ Média diária │ Média do período
▼ Últimos 30 dias · 19/07–17/08  │ faixa de cálculo│           │  334 (30 dias)│ 408 (21 dias úteis ✓)
  19/07 dom              19  ... │  15  ...  64    │ ...  30   │      64      │  fim de semana
  20/07 seg              22  ... │  22  ...  318   │ ...  17   │     242      │        ✓
```

- **Período:** abre nos **últimos 30 dias** (até o último dia com dado). Também há **ano** e **mês**: aí cada mês
  vira um bloco, recolhido como "resumo" (média de cada horário). A API recebe um parâmetro só, `periodo`, no
  formato do Framework: `30d` (padrão), `AAAA` ou `AAAA-MM`, desde 2019; mês no futuro responde 400. Desde a
  TERMAL-179 (PR #112) dá para **marcar mais de um ano** de uma vez.
- **Colunas:** os 48 horários de meia hora. **Horários: Só a faixa** esconde os de fora da faixa (as contas não
  mudam).
- **Faixa de cálculo:** o recorte de horário (ex.: Diurno, 06:00–20:00) fica emoldurado em azul. As médias usam só
  os horários dentro da faixa.
- **As duas médias da direita** (regra da CET, já no domínio):
  - **Média diária:** a média do dia na faixa. No topo do bloco, a média de **todos** os dias com dado.
  - **Média do período:** ✓ se o dia entra, ou o motivo (não útil, feriado, sem dado...). No topo, a média só dos
    **dias úteis com ✓** (ou de todos os dias, se a configuração mandar). É esse o número do cartão. As duas são
    **média das médias diárias**.
- **Bolinha ao lado do dia (•):** **data atípica** (feriado, aniversário de SP...): mexe muito no trânsito.
- **Cartões de cima:**
  - **Dia:** setas, calendário (do primeiro ao último dia com dado), botão **Hoje** e o selo "Ontem", "Há N dias"
    (ou meses, anos), contado até o **dia mais recente com dado**, não até hoje; o botão e o selo só aparecem fora
    dele. Média e pico do dia. Clicar numa linha da grade também escolhe o dia.
  - **Período:** o intervalo, os dias úteis, a **Média do mês** ou **do ano** e o pico (com data, hora e o tipo do
    dia, ex.: suspensão de rodízio).
- **Painel "Dias do cálculo"** (TERMAL-47): a quantidade de dias do cartão e a média da linha do mês abrem um painel
  lateral com a lista dos dias e o **motivo** de cada um que fica de fora. Fecha pelo X, clicando fora ou com Esc.
- **Barra do topo:** a faixa de cálculo e "**Atualizado em:** 17/08 · 14:00" (TERMAL-178), a **última
  atualização** dos dados ("Sem dados" com o banco vazio), e um botão que busca tudo de novo.
- **Botão Escala** da legenda: abre **Configurações** (TERMAL-152).
- **Exportar:** Excel, JPG e PDF (ver [[#Exportar]]).
- **Ainda sem ação:** Ajuda.

**Termal histórico** é a mesma tabela olhando para trás. Por enquanto fica tudo na Tabela termal.

## Comparativos
Rota `/comparativos`, com duas abas e um **calendário no cabeçalho** (TERMAL-265) que escolhe o dia das duas. As
contas são do domínio (`Comparativos.Semanas`, `Comparativos.Diario`, `Comparativos.AnoAnterior`), as mesmas para as
duas abas. Os dias que faltam no banco vão para a fila da CET (ver [[#Como os dados chegam]]).

**Gráfico diário** (`GET /api/v1/comparativos/grafico-diario`, TERMAL-199 a 204):
- A curva do dia nos 48 horários, a **média dos últimos dias iguais** (mesmo dia da semana, pela Referência semanal)
  e o **ano anterior**.
- Cartões: Lentidão agora (só no dia mais recente com dado), Média do dia e Pico.
- **Faixa do normal** (regra 99, TERMAL-189): em cada horário, média ± 1 desvio padrão do mesmo dia da semana no ano
  escolhido em **Limites**, sem janeiro, fevereiro, julho, feriados e emendas. Horário com menos de 2 dias fica sem
  limite. Conta portada do SQL do framework para `LimitesDaFaixaDoNormal`.
- **Os limites são calculados na hora**, e não gravados numa tabela (substituiu TERMAL-188 e 192): levam ~24 ms por
  ano, e assim marcar um feriado ou a CET corrigir um dia já muda a faixa, sem nada para apagar e refazer.
- Painel "Como ler o gráfico" com as datas olhadas, a situação e o motivo de cada uma.

**Comparação semanal** (`GET /api/v1/comparativos/comparacao-semanal`, TERMAL-207 a 215):
- Botões de **domingo a sábado**: cada um leva ao dia mais recente com dado daquele dia da semana.
- Compara o dia com as **semanas anteriores**: cada semana sai como entrou, fora (data atípica, com o nome) ou sem
  dados, e se entrou no lugar de outra (**reposição**).
- O ícone **Marcar como atípica** de cada semana (e o botão Data atípica do cabeçalho) abre o cadastro de data
  atípica; ao salvar, a comparação é refeita sem aquela semana.

## Datas atípicas
Feriados, emendas, suspensões de rodízio e eventos que mexem no trânsito. Antes vinham só do calendário em memória
do domínio; desde a TERMAL-225 (PR #88) ficam **no banco** (tabela `DataAtipica`) e as contas leem de lá por
`IDatasAtipicasRepositorio`. Detalhes no repo: `docs/datas-atipicas.md`.

- **Carga automática** (TERMAL-240/246): um serviço em segundo plano roda na subida da API e uma vez por dia. Gera
  os feriados, emendas, suspensões e eventos conhecidos de cada ano (de 2019 ao ano que vem) a partir do
  `CalendarioDoTermal` do domínio e grava **só a diferença**, comparando pela `ChaveDaCarga` (ex.:
  `feriado:2026-04-21`).
- **O que a tela mexeu, a carga respeita:** linha carregada e alterada pela tela ganha `AlteradaEm` e a carga não
  mexe mais nela; excluída pela tela não é apagada (ganha `ExcluidaEm`), para a carga não recriá-la.
- **Emenda não é linha própria:** é o `DiaAnterior` ou `DiaSeguinte` de um feriado.
- **Expandir a cada leitura** em vez de gravar um dia por linha: editar ou trocar a chave vale na hora, sem tabela
  derivada para manter em dia.
- **Chave "Nos cálculos"** (`DesconsiderarNasMedias`): com vários acontecimentos no mesmo dia, ele sai das médias se
  pelo menos um estiver ligado.
- **Tela** `/datas-atipicas` (TERMAL-238 a 243, PR #98): lista do ano com busca e filtro por tipo, formulário Nova
  data atípica (avisa o que a data já tem), editar, excluir e a chave Nos cálculos em cada linha.
- **Não há API da CET para suspensões:** as conhecidas vêm da planilha, pela carga; as novas entram pela tela.

## Exportar
Decisão registrada no repo em `docs/exportacao.md` (TERMAL-249):
- **Excel no servidor**, com a ClosedXML e os mesmos casos de uso da tela (assim os números batem). Todo Excel começa
  com as informações da exportação (tela, período, faixa, regra da média, unidade, data e hora) e arredonda os km
  pelas **casas decimais** das Configurações (`PlanilhaDaExportacao`, TERMAL-252).
- **JPG e PDF no navegador**, com html-to-image e jsPDF instaladas no projeto: nada sai para sites de terceiros (há um
  teste de ponta a ponta que bloqueia a rede e confere). A html2canvas foi descartada porque não entende as cores
  `oklch`.
- **A imagem não é um print da tela** (TERMAL-259): `ImagemDaTabelaTermal` desenha fora da vista os painéis com o
  período escolhido no menu Exportar, com cabeçalho (logo da CET, período, faixa, filtros) e rodapé.
- **Desempenho:** copiar só as propriedades de estilo que mudam o desenho levou a imagem da Tabela termal de 15–20 s
  para ~4 s (commit `412c2ca`).
- **O que exporta:** Tabela termal (Excel, JPG, PDF), as duas abas dos Comparativos e o Excel do ano das Datas
  atípicas. Nome do arquivo no formato `indicadores-tabela-termal-ultimos-30-dias-aaaa-mm-dd.xlsx`.

## Configurações
TERMAL-180 (guardar) e TERMAL-181 (usar na Tabela termal), PR #76. Uma **linha única** na tabela
`ConfiguracoesDoSistema` (`Id = 1`), lida e gravada por `GET` e `PUT /api/v1/configuracoes`.

| Configuração | Valores | Padrão |
|---|---|---|
| Dias úteis | 0 (domingo) a 6 (sábado), pelo menos 1 | segunda a sexta |
| Média mensal e anual | `dias_uteis` ou `todos` | `dias_uteis` |
| Escala | `automatica`, ou `manual` com 3 cortes (amarelo, laranja, vermelho) crescentes e com 10 km ou mais entre eles | automática |
| Casas decimais | `inteiro`, `uma`, `duas`, `completo` | `inteiro` |
| Referência semanal | quantas semanas anteriores olhar e se repõe a semana que sai por data atípica | 5 semanas, repondo |

- **A linha padrão nasce na migration** (`SemeiaConfiguracoesDoSistema`), e não no primeiro `PUT`. Por quê: com
  o banco vazio, duas pessoas salvando ao mesmo tempo tentariam **inserir** a linha 1 e uma quebraria (commit
  `dced006`). Assim o caso de uso só lê e altera, sem plano B (commit `2834a29`).
- **A Tabela termal usa:** os dias úteis e a regra da média viram as `RegrasDeCalculo` do domínio (antes era
  `RegrasDeCalculo.Padrao`); com escala manual, os cortes salvos substituem os automáticos. A resposta devolve
  `regras` e o `modo` da escala (`ConsultarTabelaTermalUseCase`, commit `32bc885`).
- **Casas decimais** (TERMAL-184, PR #82): aplicadas na Tabela termal e no arredondamento do Excel.
- **Referência semanal** (TERMAL-79, PR #100): usada pelos Comparativos (migration
  `AdicionaReferenciaSemanalNasConfiguracoes`).
- **Tela** `/configuracoes` pronta (PR #82): blocos Regras de cálculo (TERMAL-182), Escala de cores (TERMAL-183),
  casas decimais e Referência semanal. Salvar refaz as contas das telas abertas.
- **Testes:** da API (TERMAL-186, PR #83) e de ponta a ponta (TERMAL-187, PR #84).

## Telas
Lista única em `web/src/lib/telas.ts`. Fora a Tabela termal, os Comparativos, as Datas atípicas e as
Configurações, todas só têm o cabeçalho e o seletor de faixa.

| Grupo | Tela | Para que serve (pelo que se sabe hoje) |
|---|---|---|
| Acompanhamento | Tabela termal | o mapa de calor acima |
| | Comparativos | Gráfico diário e Comparação semanal (**pronta**, ver [[#Comparativos]]) |
| | Corredores e grupos | lentidão por via ou grupo de vias |
| Histórico | Médias mensais | totais e médias do mês (ex.: número para a imprensa) |
| | Dias da semana | comportamento por dia da semana |
| | Médias horárias | comportamento por horário |
| | Termal histórico | a tabela termal dos anos anteriores (**está no protótipo, ainda não no código**) |
| Eventos | Datas atípicas | feriados, emendas, suspensões e eventos (**pronta**, ver [[#Datas atípicas]]) |
| | Análise de eventos | efeito de um evento no trânsito |
| Análises | Análise e Relatórios Dinâmicos | tabela dinâmica, o "BI" livre |
| — | Configurações | dias úteis, regra da média, escala, casas decimais e referência semanal (**pronta**) |

## Stack
Mesma base do [[cet-medicao]]:
- **API:** .NET 10, ASP.NET Core (controllers), EF Core + SQL Server (Docker em dev), JWT
- **Testes:** xUnit na API; Playwright de ponta a ponta no front (`npm run e2e`)
- **Web:** Vite + React 19 + TypeScript, TanStack Router/Query, Tailwind 4 + shadcn, react-hook-form + zod
- Ícones: recorte da fonte Material Symbols (só os nomes listados em `MaterialSymbolsRounded-cet.txt`)

## Arquitetura (camadas)
Mesma divisão do [[cet-medicao]]: ver [[Arquitetura em camadas]].

| Projeto | Papel |
|---|---|
| `Cet.IndicadoresTermal.Api` | Controllers (`Autenticacao`, `UsuarioLogado`, `Termal`, `Comparativos`, `DatasAtipicas`, `Configuracoes`), `Program.cs`, JWT e os três serviços em segundo plano (`Servicos/`: busca de 5 em 5 min, fila dos dias anteriores, carga das datas atípicas) |
| `Cet.IndicadoresTermal.Aplicacao` | Casos de uso: login; tabela termal, gráfico diário, comparação semanal (cada um com o seu `Exportar...UseCase`), última atualização, a busca e a fila (`UseCases/Termal/`); datas atípicas (`UseCases/DatasAtipicas/`: carregar, cadastrar, editar, excluir, trocar a chave, listar, exportar); configurações; a base do Excel (`UseCases/Exportacao/`) |
| `Cet.IndicadoresTermal.Comunicacao` | DTOs de requisição e resposta |
| `Cet.IndicadoresTermal.Dominio` | Entidades (`Sessao`, `IndiceDeLentidao`, `ColetaDoTermal`, `DiaPedidoNaCet`, `ConfiguracoesDoSistema`, `DataAtipica`), interfaces de repositório e gateway, `Termal/` (regras copiadas do framework) |
| `Cet.IndicadoresTermal.Infra` | EF Core e repositórios, `WazeApiGateway`, `CetGateway` (login) e as simulações |

### O que já está pronto
- **Login no AD da CET** pelo `ICetGateway.CredenciaisConferemAsync`; em dev, uma simulação liga no lugar.
  Sessão com JWT + token de renovação gravado no banco (`Sessao`), renovar e sair.
- **Perfis:** Administrador, Operações, Consulta.
- **Layout:** barra do topo (com a última atualização), menu lateral, cabeçalho de tela.
- **Faixa de cálculo** (TERMAL-121 a 127): faixas prontas (Diurno, Pico manhã, Pico tarde, Dia todo) ou Manual.
  As posições vão de 0 a 47: Diurno é `inicio: 12` (06:00) até `fim: 40` (20:00). Ver
  `web/src/lib/faixa-de-calculo.ts`, commit `f3a0c90`.
- **Tabela termal** com os dados reais da CET (ou os do protótipo, com a simulação ligada), cartões do dia e do
  período e o painel "Dias do cálculo".
- **Configurações** na API e na tela, usadas pela Tabela termal e pelos Comparativos.
- **Comparativos:** Gráfico diário (com a faixa do normal) e Comparação semanal, com calendário no cabeçalho.
- **Datas atípicas** no banco: carga automática diária, tela de cadastro, edição e exclusão, e as contas lendo de lá.
- **Exportar** em Excel, JPG e PDF na Tabela termal e nos Comparativos; Excel nas Datas atípicas.
- **Números conferidos com o protótipo novo:** últimos 30 dias no Diurno, **408 km com 21 dias úteis** e linha
  de 334 km; no Pico manhã, 401 km e pico de 839 km em 11/08 às 08:30. Ficam em testes de ponta a ponta
  (TERMAL-149: a Tabela termal inteira; TERMAL-145: a última atualização; TERMAL-146/147: contas e validação da
  faixa).
- **Formatação do C#:** o `.editorconfig` da raiz vale para o `dotnet format` (PR #75). As migrations e o domínio
  copiado (`Dominio/Termal/`) ficam com regras próprias, para a cópia continuar igual ao framework.
- **Ícone da aba:** o logo da CET (PR #72).
- **Sem comentários no código** da API e do web (PR #133).
- **e2e mais rápido:** o login é feito uma vez e a sessão fica salva, com 2 workers (PR #134).
- **Microsoft.Bcl.Cryptography fixado na 10.0.16** por causa de uma vulnerabilidade (CVE-2026-128145, PR #137).

### Branches e PRs
Tudo já está na `develop` (último merge em 11/12/2026). As três branches encadeadas da primeira entrega entraram
em 25/11: a fila (`feat/termal-dias-anteriores`) foi junto com o protótipo novo no #47, depois do #44 (tabela
termal). Depois vieram:

| PR | O quê |
|---|---|
| #48, #52 | faixa de cálculo por cima da tabela e na barra do topo |
| #53 | cartões do dia e do período e o painel "Dias do cálculo" (TERMAL-47) |
| #54 | estado das escolhas duplicado depois do merge |
| #60 | teste do dia só com valores fora da faixa |
| #61 | testes das contas e da validação da faixa (TERMAL-146/147), da última atualização (TERMAL-145), mensagens de faixa inválida (TERMAL-118) e "Sem dados" na pílula (TERMAL-109) |
| #69 | teste de ponta a ponta da tela (TERMAL-149) e ajustes ao protótipo (TERMAL-129, 133, 140, 150 a 152) |
| #70 | classes do Tailwind no lugar das variáveis (TERMAL-150/151) |
| #71 | "Atualizado em:" na barra do topo (TERMAL-178) |
| #72 | logo da CET no ícone da aba |
| #73 | checagem de horário separada da validação da faixa Manual |
| #75 | `.editorconfig` do C# e `dotnet format` |
| #76 | configurações (TERMAL-180) usadas na Tabela termal (TERMAL-181) |
| #82 | tela de Configurações: Regras de cálculo, Escala de cores e casas decimais (TERMAL-182 a 185) |
| #83, #84 | testes das Configurações pela API (TERMAL-186) e de ponta a ponta (TERMAL-187) |
| #88 | datas atípicas no banco, com a carga automática, e as contas lendo de lá (TERMAL-218, 225, 235, 240, 246) |
| #98 | tela das Datas atípicas: lista, cadastro, edição, exclusão e a chave Nos cálculos (TERMAL-223 a 243) |
| #100 | Comparativos com as abas e a Referência semanal nas Configurações (TERMAL-79, 191 a 198, 208 a 210) |
| #103 | Excel do ano das Datas atípicas, com a ClosedXML (TERMAL-241, 245) |
| #109 | Comparação semanal ligada à API (TERMAL-207, 211 a 214) |
| #110 | testes do cadastro das datas atípicas (TERMAL-233) |
| #111 | marcar data atípica pela Comparação semanal (TERMAL-215) |
| #112 | mais de um ano na Tabela termal (TERMAL-179) |
| #121 | Gráfico diário ligado à API, faixa do normal, fila nos Comparativos, Excel dos Comparativos e a base do Excel (TERMAL-189, 199 a 206, 216, 217, 249, 252) |
| #128 | menu Exportar, imagem e PDF com cabeçalho e rodapé, Excel da Tabela termal (TERMAL-250, 251, 255 a 258) |
| #129 | imagem própria da Tabela termal e testes da exportação (TERMAL-259, 261, 262) |
| #130 | testes da carga e da tela das datas atípicas (TERMAL-248) |
| #131 | calendário no cabeçalho dos Comparativos (TERMAL-265) |
| #132 | PDF: painel que cabe numa página não é cortado; ícone do gráfico no PDF |
| #133 | remove os comentários do código |
| #134 | e2e com a sessão salva e 2 workers |
| #137 | Microsoft.Bcl.Cryptography fixado na 10.0.16 (vulnerabilidade) |

Migrations: `AdicionaIndiceDeLentidao`, `AdicionaDiaPedidoNaCet`, `DesisteDoDiaQueFalha`,
`AjustaAFilaDosDiasAnteriores`, `AdicionaConfiguracoesDoSistema`, `SemeiaConfiguracoesDoSistema`,
`AdicionaDataAtipica`, `AdicionaReferenciaSemanalNasConfiguracoes`.

### Diferença para confirmar com a CET
A **média anual** do cartão não bate com o protótipo: 2026 dá **403 km com 150 dias úteis** (protótipo: 402 com
149) e 2019 dá 487 (protótipo: 484). Os dias que entram na média são **exatamente os mesmos** do protótipo, então a
diferença está na conta do cartão. O sistema segue a regra do backlog (média dos dias que entram). Os últimos 30
dias, por outro lado, batem exatos.

### Ambiente local
- O banco sobe com `docker compose -p cet-termal -f infra/docker-compose.yml up -d`. Sem o `-p`, o Docker confunde
  com o banco do [[cet-medicao]] (as duas pastas se chamam `infra`) e troca um container pelo outro.
- A API só sobe em **Development**: abra a `.slnx` (não a pasta), em **Debug**, perfil **https**.
- **User Secrets** (botão direito no projeto da Api → Gerenciar Segredos do Usuário): a chave do JWT, o token da
  WazeApi e `"Termal:UsarSimulacao": false` para usar os dados reais. Ficam só na máquina: em outra máquina,
  grave de novo.
- **Banco novo começa vazio:** ao abrir a tela, a fila busca os 30 dias e os 12 meses da escala (cerca de 2 horas).
- Com a API aberta no Visual Studio, o build em **Debug** pelo terminal falha (as DLLs ficam presas): use
  `-c Release` para testes e migrations.
- Login de teste: o da simulação descrito no README do repo.
- **Data parada na simulação** (TERMAL-217): com `Termal:UsarSimulacao`, a chave `Termal:DataDaSimulacao` para o
  "hoje" da API numa data (a hora continua andando). Os e2e usam 18/08/2026, logo depois da série simulada, para o
  cadastro de datas atípicas (que só aceita o ano corrente) não quebrar em 2027. Fora da simulação, a chave impede a
  API de subir. A sessão e o JWT continuam com a hora de verdade.

## Estudo do data warehouse (proposta, 13/12/2026)
A CET quer o banco do Termal preparado para um data warehouse, ainda sem aprovação formal. A proposta: o banco do
Termal vira o lado de leitura já em [[Modelo estrela (data warehouse)|modelo estrela]], com os schemas `staging`,
`dw` e `app`, e tudo o que roda sozinho sai da API para um Worker. Detalhes e motivos em
[[2026-12-13 Preparar o banco do Termal como data warehouse]].

- Como defender a proposta na conversa com a CET: [[2026-12-14 Defesa do modelo estrela]]
- Doc do estudo: https://claude.ai/artifact/SuYpqxxzvS2p3gfuCgyy7x
- Board no Miro: https://miro.com/app/board/uXjVEDIjHx4=/ (1 arquitetura proposta, 2 uma execução do Worker,
  3 modelo estrela, 4 exemplo CET x estrela, 5 arquitetura de hoje, 6 arquitetura prevista)

## Deploy na CET (homologação)
**Quem publica é a própria CET**, à mão. Nós entregamos um pacote: scripts SQL, a API compilada (*publish*) e um
`LEIA-ME`. Ver [[2026-12-03 Deploy do Termal no IIS da CET sem proxy]] e [[Hospedar ASP.NET Core no IIS]].

**O ambiente** (pelo deploy do Trânsito Agora, no mesmo servidor):
- servidor Windows antigo, com IIS **sem URL Rewrite e sem ARR**, e a CET **não instala nada**;
- runtimes do .NET até o **10** instalados, com apps .NET 10 já rodando;
- cada sistema fica numa **subpasta** do site, como *Application*, com um pool próprio.

**Como o Termal se encaixa:**
- a API entrega o front (`wwwroot`): uma Application só, sem proxy;
- rotas com `#` e caminhos relativos, para rodar em qualquer subpasta;
- pool **No Managed Code**, sempre ligado (por causa da busca em segundo plano);
- **migrations viram scripts SQL** que a CET roda no SSMS (`dotnet ef migrations script --idempotent`).
  - Cuidado: no script idempotente, um `UPDATE` cru que usa uma coluna criada na mesma migration falha. A saída é
    envolver o `UPDATE` em `EXEC(N'...')`.

**Do lado da CET:** criar a Application e o pool, preencher o `appsettings.Homologacao.json` (WazeApi, grupo do AD,
chave do JWT, banco), rodar os scripts e liberar a saída por HTTPS para a WazeApi e o AD.

**Para atualizar:** `app_offline.htm`, copiar tudo menos o `appsettings.Homologacao.json`, tirar o
`app_offline.htm` e conferir o `/health`.

## Conceitos usados aqui
- [[Arquitetura em camadas]]
- [[Gateway]]: `ICetGateway` (login) e `IWazeApiGateway` (lentidão) no Dominio, implementados na Infra
- [[Repository Pattern]]: `ITermalRepositorio` só lê; quem grava é a busca
- [[Serviço em segundo plano (BackgroundService)]]: a busca de 5 em 5 minutos, a fila e a carga das datas atípicas
- [[Injeção de dependência]]
- [[async-await e CancellationToken]]
- [[Records]]: DTOs da `Comunicacao`
- [[Migrations]]
- [[Modelo estrela (data warehouse)]]: estudo do DW; a `IndiceDeLentidao` já é longa (uma linha por horário)
- [[Hospedar ASP.NET Core no IIS]]: o deploy na CET

## Decisões
- [[2026-12-07 Exportar Excel no servidor e imagem e PDF no navegador]]
- [[2026-12-07 Calcular os limites do Gráfico diário na hora]]
- [[2026-11-23 Copiar o domínio do Termal do framework]]
- [[2026-11-24 Buscar os dias anteriores por uma fila no banco]]
- [[2026-12-13 Preparar o banco do Termal como data warehouse]] (proposta, sem aprovação da CET)
- [[2026-12-03 Deploy do Termal no IIS da CET sem proxy]]

## Próximos passos
- [ ] Levar à CET as perguntas do estudo do DW: volume das `Fato_Wz*`, views ou API, CSV do histórico, script do
  estudo, nível do Waze na `wzJams`, histórico dos critérios, suspensão de volta para a `Rodizio.Suspensao`.
- [ ] **Deploy:** servir o front pela API, com rotas `#` e caminhos relativos, e refazer o pacote e o `LEIA-ME`.
- [ ] **Deploy:** confirmar com a CET o módulo do ASP.NET Core no IIS e a pré-carga (*Application Initialization*).
- [ ] **Deploy:** abrir o PR da correção da migration `DesisteDoDiaQueFalha` (o `UPDATE` dentro de `EXEC`).
- [ ] Descobrir por que a CET falha em **09/12/2025** (o motivo agora fica em `UltimaFalha`).
- [ ] Confirmar com a CET **desde quando a WazeApi tem dado** (`Termal:DiasAnteriores:PrimeiroDia`, hoje 2019-01-01).
- [ ] **Carga inicial** do histórico desde 2019, sem depender de alguém abrir cada ano (algumas horas na fila).
- [ ] Confirmar com a CET a conta da **média anual** do cartão (403 × 402).
- [ ] Mostrar quantos dias têm valor em cada horário na dica do "resumo" (o protótipo mostra; a API não devolve).
- [ ] Dar ação a **Ajuda**.
- [ ] Criar a tela **Termal histórico** no código (está no protótipo).
- [ ] Criar as telas que ainda só têm o cabeçalho: Corredores e grupos, Médias mensais, Dias da semana, Médias
  horárias, Análise de eventos e Análise e Relatórios Dinâmicos.
- [x] Criar a tela de **Configurações** no front (PR #82).
- [x] Aplicar as **casas decimais** salvas na Tabela termal e no Excel (PR #82, #121).
- [x] **Exportar** em Excel, JPG e PDF (PRs #103 a #132).
- [x] **Comparativos:** Gráfico diário e Comparação semanal (PRs #100, #109, #111, #121, #131).
- [x] **Datas atípicas** no banco, com carga automática e tela de cadastro (PRs #88, #98).
- [x] Abrir os PRs da fila e da tela nova (encadeados no #44) e fazer o merge na ordem certa.
- [x] **Escala** configurável: automática ou manual, salva nas Configurações (o botão da legenda abre a tela).
- [x] Definir **como a CET entrega os dados**: API própria (WazeApi), gravando no nosso banco.
- [x] **Busca na CET:** de 5 em 5 minutos e fila sob demanda dos dias anteriores.
- [x] Mostrar a **última atualização** na barra do topo.
- [x] Marcar **datas atípicas** nos dias (calendário do domínio, na Tabela termal).

---
origem: claude
revisado: false
tipo: projeto
repo: https://github.com/RautakiTecnologia/cetsp-medicao-de-contratos
pasta: ~/dev/cet/cet-medicao
status: ativo
---
# cet-medicao

## O que é
Sistema de **medição de contratos** (trabalho). O fiscal de um contrato registra o que foi executado no
período (itens e quantidades, com anexos como o termo de aceite) e envia ao gestor. O gestor assina e
encaminha à Financeira, ou devolve ao fiscal para correção.

Dados de usuários e contratos vêm de um sistema externo, a **CET**, por meio de um [[Gateway]]. Por
enquanto ele é um mock (`CetGatewayMock`), porque a integração real ainda não existe.

### Ciclo de vida da medição
```text
Rascunho ──enviar──▶ ComGestor ──encaminhar──▶ EnviadaFinanceira
                        │  ▲
                devolver│  │corrigir (reenvia ao gestor)
                        ▼  │
                     Devolvida ──▶ Corrigida ──encaminhar──▶ EnviadaFinanceira
(Cancelada: feito pela Financeira fora do sistema)
```
Quem garante que só se encaminha uma medição `ComGestor` é a própria entidade: ver [[Modelo de domínio rico]].

## Stack
- **API:** .NET 10, ASP.NET Core (controllers), EF Core + SQL Server, JWT, FluentValidation
- **Testes:** xUnit, NSubstitute, AwesomeAssertions, SQLite em memória
- **Web:** Vite + React + TypeScript, TanStack Router/Query, cliente gerado pelo **Orval** a partir do OpenAPI
- Versões dos pacotes num lugar só: `api/Directory.Packages.props` (Central Package Management)

## Arquitetura (camadas)
Mesma ideia do [[cash-flow]], mas com a regra de dependência levada a sério: ver [[Arquitetura em camadas]].

| Projeto | Papel |
|---|---|
| `Cet.Medicao.Api` | Controllers, `Program.cs`, `TratadorDeExcecoes` (exceção → HTTP), JWT |
| `Cet.Medicao.Aplicacao` | Casos de uso (`EnviarMedicaoUseCase`...), validadores |
| `Cet.Medicao.Comunicacao` | DTOs de requisição e resposta (records) |
| `Cet.Medicao.Dominio` | Entidades, regras, **interfaces** de repositório, gateway e [[Unit of Work]] |
| `Cet.Medicao.Infra` | EF Core, repositórios, `UnidadeDeTrabalho`, `CetGatewayMock`, geração de tokens |

### Contrato da API → front
```text
controllers + records (C#) ──build──▶ api/openapi/Cet.Medicao.Api.json ──npm run api:gerar──▶ web/src/api/gerado/
```
O `Name = "..."` da rota vira o nome do hook (`useListarContratos`) e o `[ProducesResponseType<T>]` vira o tipo.
Sem eles o front recebe `unknown`. C#, JSON do contrato e código gerado vão **no mesmo commit**.

### Erros
Casos de uso lançam exceções do domínio; o `TratadorDeExcecoes` (um `IExceptionHandler`) traduz para HTTP
com `ProblemDetails`:

| Exceção | HTTP |
|---|---|
| `RegraVioladaException`, `ValidationException` (FluentValidation) | 422 |
| `RequisicaoInvalidaException` | 400 |
| `NaoAutorizadoException` | 401 |
| `AcessoNegadoException` | 403 |
| `NaoEncontradoException` | 404 |

Commit `c442f10`.

### Rodar local
- `npm run dev` usa o **mock** do front (só aceita um usuário e não conhece endpoints novos). Para a API de
  verdade: `npm run dev:api`.
- Migrations não rodam sozinhas: `dotnet ef database update` com `--project` e `--startup-project` apontando
  para a `Infra`.

## Conceitos usados aqui
- [[Arquitetura em camadas]]: a regra de dependência e onde mora cada interface
- [[Gateway]]: `ICetGateway` no Dominio, mock na Infra (commit `6e177c2`)
- [[Unit of Work]]: `IUnidadeDeTrabalho` no Dominio com `ExecutarEmTransacaoAsync` (commit `a6ade20`)
- [[Dual write]]: o problema que a transação resolve, e um caso ainda aberto
- [[Modelo de domínio rico]]: `MedicaoDeContrato` com setters privados e métodos `Enviar`/`Encaminhar`/`Devolver`
- [[Injeção de dependência]]: `AddAplicacao` e `AddInfra`, scoped × singleton, `TimeProvider`
- [[async-await e CancellationToken]]: todo caso de uso recebe `CancellationToken ct`
- [[FluentValidation]]: `SalvarRascunhoValidador`
- [[Records]]: DTOs da `Comunicacao` e `SaldoReservado`
- [[Value Converter do EF Core]]: itens apontados e o que mudou na correção, como JSON numa coluna

## Decisões
- [[2026-10-26 Sessão de 24h e CET só no login]]
- [[2026-11-04 Regras do envio na entidade antes da transação]]
- [[2026-11-12 Adiar o Início do gestor até a história]]
- [[2026-11-17 Correção como rascunho ligado à medição]]
- [[2026-11-30 Simular o que o GC ainda não definiu]]

## Histórias quebradas no Jira
Projeto MDC ("Medição de Contratos") no Jira da Rautaki. Quebradas com a skill `quebrar-historia-jira` e
criadas pelo conector do Jira em 30/11/2026.

| História | Subtarefas | O que ficou decidido |
|---|---|---|
| MDC-47 Painel do Gestor | MDC-322 a 347 | Indicadores separados da lista (327/346, 341/347); contratos terminando mais perto ficam no topo; tudo vem do GC |
| MDC-51 Contratos (busca e consulta) | MDC-348 a 368 | MDC-348 é a busca de referência no GC; o Painel reaproveita (MDC-323); "Corrigida" conta como esperando o Gestor |
| MDC-53 Cards, lista e tabela | MDC-369 a 380 | Ordenar, filtrar e paginar no front; filtro "Contrato" por UO; escolha da visão guardada no navegador |
| MDC-58 Documentos e modelos | MDC-381 a 394 | Download pelo gateway do GC com simulação, sempre pela nossa API |
| MDC-57 Titulares e suplentes | MDC-395 a 406 | Histórico vem do GC; destacar o próprio nome pelo ID do usuário; card só no Início do Fiscal e no Painel do Gestor |
| MDC-86 Ajuda e modelos | MDC-407 a 411 | Descrição dos modelos depende da MDC-58 |
| MDC-71 Pedir devolução | MDC-412 a 433 | Pedido aberto = colunas na medição, não situação nova; resposta do Gestor (recusar ou devolver com itens) fica aqui, não na MDC-74; e-mail à GFI simulado |
| MDC-82 Exportar medições do contrato | MDC-434 a 442 | Sem Banco de dados; um serviço monta os dados e serve ao PDF e ao Excel; perfil Consulta vê tudo sem situação; o topo do arquivo conta só as medições exportadas |

**Em aberto**
- [ ] MDC-73 e MDC-90 têm o mesmo título: possível duplicada.
- [ ] Anexos quebrados ("Visualização indisponível") nas subtarefas da MDC-47: apagar na tela do Jira.
- [ ] Colar os prints do protótipo nas subtarefas com seção "Protótipo" só com a legenda (ex.: MDC-436, 437).
- [ ] Perguntar ao PO qual é a tela inicial do Gestor autorizado (anotado na MDC-405).
- [ ] Confirmar em que situações o Gestor vê "Devolver ao fiscal" (MDC-417).
- [ ] Histórias ainda sem subtarefas: MDC-73, 74, 83, 85, 89, 90, 91, 92, 96 a 106.

## Próximos passos
- [ ] **Dual write na renovação do token.** O `RenovarTokenUseCase` revoga o token antigo e grava o novo em
  dois `SaveChanges` separados. Ver [[Dual write#No cet-medicao: ainda aberto]].
- [ ] **FluentValidation no login e na renovação**, no lugar dos `if` + `throw` (padrão já usado no
  `SalvarRascunhoValidador`). Ver [[FluentValidation]].
- [ ] Fechar a janela do encaminhamento (`TODO(MDC-182)`): CET aceitou e o commit falhou. Ver
  [[Dual write#No cet-medicao: banco + CET no encaminhamento]].
- [x] Ligar o fluxo de **correção** (`Corrigida`): feito em 17/11/2026, em 4 PRs empilhados sobre a devolução
  com motivo por item. Ver [[2026-11-17 Correção como rascunho ligado à medição]].
- [ ] Guardar as **observações** no rascunho (hoje se perdem ao salvar no meio da correção).
- [x] Gestor **devolver de novo** uma medição `Corrigida` (18/11/2026, PR em cima da pilha da correção).
- [ ] Fiscal **solicitar devolução**: outro fluxo.
- [ ] Trocar o `CetGatewayMock` pela integração real quando a CET entregar os endpoints.

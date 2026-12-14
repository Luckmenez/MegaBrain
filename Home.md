---
revisado: false
tipo: indice
---
# Home

Ponto de entrada do vault. Se uma nota não está ligada daqui (direta ou indiretamente), ela está perdida.
Links em cinza são notas que ainda não existem: a lista do que escrever depois.

> **Para revisar:** [[Revisar]]

## Projetos
- [[cet-medicao]]: medição de contratos (trabalho). .NET 10 + EF Core + SQL Server, React
- [[cetsp-indicadores-termal]]: "BI de trânsito" da CET, tabela termal de km de lentidão (trabalho). .NET 10 + React
- [[cash-flow]]: API de controle de despesas (estudo). .NET + EF Core + MySQL

## Conhecimentos

### Arquitetura
- [[Arquitetura em camadas]]: a regra de dependência, comece por aqui
- [[Modelo de domínio rico]]
- [[Gateway]]
- [[Dual write]]
- [[Unit of Work]]
- [[Repository Pattern]]
- [[Modelo estrela (data warehouse)]]: fato e dimensões, formato longo x 48 colunas

### C#
- [[Injeção de dependência]]
- [[async-await e CancellationToken]]
- [[FluentValidation]]
- [[Records]]

### .NET / EF Core
- [[DbContext]]
- [[Migrations]]
- [[AsNoTracking e Change Tracker]]
- [[Value Converter do EF Core]]
- [[Serviço em segundo plano (BackgroundService)]]
- [[Hospedar ASP.NET Core no IIS]]

### IA
- [[Contexto para agentes de IA]]
- [[Skills do Claude Code]]
- [[MCP]]

## Decisões
- [[2026-12-13 Preparar o banco do Termal como data warehouse]] ([[cetsp-indicadores-termal]])
- [[2026-12-07 Exportar Excel no servidor e imagem e PDF no navegador]] ([[cetsp-indicadores-termal]])
- [[2026-12-07 Calcular os limites do Gráfico diário na hora]] ([[cetsp-indicadores-termal]])
- [[2026-12-03 Deploy do Termal no IIS da CET sem proxy]] ([[cetsp-indicadores-termal]])
- [[2026-11-30 Simular o que o GC ainda não definiu]] ([[cet-medicao]])
- [[2026-11-24 Buscar os dias anteriores por uma fila no banco]] ([[cetsp-indicadores-termal]])
- [[2026-11-23 Copiar o domínio do Termal do framework]] ([[cetsp-indicadores-termal]])
- [[2026-11-17 Correção como rascunho ligado à medição]] ([[cet-medicao]])
- [[2026-11-12 Adiar o Início do gestor até a história]] ([[cet-medicao]])
- [[2026-11-11 Manter IUnitOfWork na Infrastructure]] ([[cash-flow]])
- [[2026-11-04 Regras do envio na entidade antes da transação]] ([[cet-medicao]])
- [[2026-10-26 Sessão de 24h e CET só no login]] ([[cet-medicao]])

## LinkedIn
- [[Posts do LinkedIn]]: posts com material de apoio animado, registro do que já fiz e ideias de tema

## Skills
- [[Como usar as skills]]: o que tem, como chamar, como instalar numa máquina nova

## Padrões
O que eu escolho usar. A IA lê antes de implementar e só segue os itens marcados.
- [[CSharp|C#]]
- [[Publicação de .NET com React]]: um pacote só, com a API entregando o front

## Regras do vault
- [[Revisar]]: tudo o que o Claude criou ou alterou e eu ainda não conferi
- `CLAUDE.md` (raiz deste vault): pastas, nomes, regras e como escrever caminhos que funcionam em qualquer máquina

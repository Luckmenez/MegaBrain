---
origem: claude
revisado: false
tipo: decisao
projeto: cetsp-indicadores-termal
data: 2026-12-07
status: aceita
---
# Calcular os limites do Gráfico diário na hora

## Contexto
O **Gráfico diário** dos Comparativos do [[cetsp-indicadores-termal]] mostra uma faixa do "normal" para cada meia
hora (regra 99): **média ± 1 desvio padrão amostral** dos dias do ano, sem janeiro, fevereiro, julho, feriados e
emendas. Horário com menos de 2 dias não tem limite.

O plano inicial (cards TERMAL-192 e 247) era **gravar** os limites: um registro por ano desde 2019, calculado na
primeira vez que fosse pedido. Ao marcar uma nova data atípica, os limites daquele período seriam apagados, para
serem recalculados no próximo pedido.

## Opções consideradas
1. **Gravar por ano e invalidar** quando uma data atípica mudar.
2. **Calcular a cada consulta**, a partir dos índices já gravados no banco.

## Decisão e porquê
**Opção 2.** A conta de um ano levou **cerca de 24 ms**: não há o que economizar guardando.
- **Gravar cria um problema de sincronia:** toda mudança de data atípica (e toda releitura de dia da CET) teria
  que lembrar de apagar os limites certos. Esquecer um caso mostra limite errado sem ninguém perceber.
- **Calculado na hora, o limite sempre bate com os dados e com as datas atípicas atuais.**
- Menos código: sem tabela, sem migration, sem invalidação.

## Consequências
- Os cards **TERMAL-192 e 247** (gravar e invalidar os limites) foram marcados **[X Excluir]**.
- Código: `LimitesDaFaixaDoNormal` e `ConsultarGraficoDiarioUseCase`, commit `f6e7726`; a seção do
  `docs/datas-atipicas.md` foi corrigida no commit `20dcd70`.
- Se um dia a conta ficar pesada (ex.: muitos anos juntos), o cache em memória resolve antes de precisar gravar.
- **Em aberto:** os limites da planilha que a CET usa hoje não batem exatos com a regra 99. Conferir com a CET.

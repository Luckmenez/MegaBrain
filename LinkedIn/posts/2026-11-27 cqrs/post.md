---
origem: claude
revisado: false
tipo: post-linkedin
tema: CQRS
status: rascunho
publicado_em:
---
# CQRS no quadro do detetive

Registro: [[Posts do LinkedIn]]

## Conceito
CQRS como um quadro de investigação. As fichas `Pedido`, `Cliente` e `ItemPedido` são as tabelas de
escrita, e os barbantes são os JOINs. **Sem CQRS**, cada pergunta "Meus pedidos?" percorre os barbantes e
refaz a soma, e a fila cresce. **Com CQRS**, a ficha `PedidoResumo` é escrita uma vez ao salvar e as
perguntas são respondidas na hora. Estilo **post-its** (cortiça, fichas, alfinetes, barbante), em 2 colunas.

Ângulo escolhido: só o conceito, com o exemplo da tela "Meus pedidos". A mensagem é "pago um pouco na
escrita para ganhar muito na leitura", e a ficha da definição desfaz o mito de que CQRS é ter dois bancos.
Ficam para próximos posts: os níveis de CQRS, a consistência eventual (mensageria) e CQRS × réplica de leitura.

## Roteiro
- **Título:** CQRS · *escreve 1× do jeito da regra, lê mil vezes do jeito da tela*
- **Legenda:** "barbante = JOIN".
- **Sem CQRS** ("o caso é montado a cada pergunta"): fichas `Pedido` (nº 1042, Aberto), `Cliente` (Ana) e
  3 `ItemPedido` (R$ 79,90 + R$ 55,00 + R$ 55,00), ligadas por barbantes. Anotações: "cada barbante é um
  JOIN" e "a soma é refeita em toda leitura". Post-it da soma: "Σ 3 itens · R$ 189,90".
- **Com CQRS** ("a ficha-resumo já está pronta"): as mesmas tabelas em miniatura ("escrita: tabelas com as
  regras"), a seta "ao salvar, escreve 1×" e a ficha `PedidoResumo` (nº 1042 · Ana · 3 itens · R$ 189,90 ·
  Aberto). Anotações: "dado repetido de propósito" e "leitura direta: sem join, sem soma".
- **Contadores:** sem CQRS, "leituras / joins"; com CQRS, "escritas / leituras / joins".
- **Definição:** "CQRS = separar o modelo de escrita (as regras) do modelo de leitura (o formato da tela)" e
  "não precisa de dois bancos: pode ser outra tabela no mesmo banco".
- **Animação (10 s):** a ficha-resumo é escrita no começo (escritas: 1); perguntas chegam a cada 1,5 s nos
  dois lados. À esquerda cada leitura acende os barbantes e a soma e leva ~3 s, então a fila cresce
  (fim: 4 na fila, leituras 2, joins 4). À direita cada resposta sai na hora (fim: leituras 6, joins 0).

## Texto do post (escrito pelo Lucas)

## Revisão

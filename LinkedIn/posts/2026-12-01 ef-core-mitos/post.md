---
tipo: post-linkedin
tema: EF Core - mitos e verdades
formato: carrossel
status: pronto
publicado_em:
---
# EF Core: 5 mitos e verdades

## Conceito
Carrossel de 8 slides no estilo **brutalista** (amarelo e preto, cards tortos, carimbo vermelho de
MITO e preto de VERDADE). Sem metáfora: cada slide traz uma frase que todo mundo repete sobre o
Entity Framework, o carimbo, a explicação curta e o código. Título do documento no LinkedIn:
**EF Core: 5 mitos e verdades**. Tags: `#dotnet #efcore`.

## Roteiro
1. **Capa**: adesivo "MITO × VERDADE", título EF CORE, "5 frases que todo mundo repete sobre o
   Entity Framework. Só 2 são verdade." + ARRASTA →
2. "async deixa a consulta mais rápida" → **MITO**. A consulta demora o mesmo; o `await` libera a
   thread e a API atende mais gente ao mesmo tempo. `await db.Pedidos.ToListAsync()`
3. "Chamar SaveChanges depois de cada Add é mais seguro" → **MITO**. Cada `SaveChanges` é uma ida
   ao banco e uma transação; um só no fim salva tudo ou nada.
4. "ToList() antes do Where dá no mesmo" → **MITO**. O `ToList()` executa a consulta e o `Where`
   depois filtra na memória, com a tabela inteira carregada. Errado × certo.
5. "AsNoTracking é para consulta só de leitura" → **VERDADE**. Menos memória e CPU; o
   `SaveChanges` não salva o que mudar nessas entidades.
6. "Find olha a memória antes de ir ao banco" → **VERDADE**. Se o contexto já rastreia a entidade
   com aquela chave, devolve sem consultar; o `FirstOrDefault` sempre vai ao banco.
7. **Resumo**: as 5 em cards com etiqueta MITO/VERDADE.
8. **Fechamento**: "Qual desses você já acreditou?" + "Salva para consultar depois."

## Texto do post (escrito pelo Lucas)
**EF Core: mitos x verdades. Só 2 dessas 5 frases são verdade.**

Quem conhece o Entity Framework sabe como ele facilita a vida da equipe de desenvolvimento. Ele é uma mão na roda tanto para lidar com as tabelas no banco de dados usando as migrations quanto para executar qualquer CRUD com métodos que funcionam igual em qualquer banco.

Contudo, existem algumas pegadinhas em que muita gente que está começando cai, assim como um dia eu também caí.

E não é só por falta de leitura da documentação: em alguns casos, podem acontecer até falhas silenciosas!

Aqui eu separei 5 frases que todo mundo repete sobre o EF. Arrasta o carrossel e tenta adivinhar antes de ver o carimbo: mito ou verdade?

Qual desses você já acreditou? Conta nos comentários.

#dotnet #efcore #csharp

## Revisão
Sugestões pontuais sobre o texto do Lucas; ele pediu a versão na íntegra e aprovou:
- Gancho: "Mitos x Verdades" virou o termo técnico + a provocação da capa ("só 2 são verdade").
- 1º parágrafo: vírgula virou ponto; "métodos agnósticos" trocado por "funcionam igual em qualquer banco"
  (agnóstico no EF é sobre o banco, não sobre o CRUD).
- Português: "pegadinhas em que muita gente cai", "não é só por falta", "podem acontecer".
- Último parágrafo: falava com dois públicos; passou a falar com quem está começando e explica o jogo
  do carrossel (mito ou verdade).
- Fechamento: a pergunta do último slide + `#dotnet #efcore #csharp`.

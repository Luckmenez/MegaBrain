---
tipo: post-linkedin
tema: EF Core - mitos e verdades
formato: carrossel
status: rascunho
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

## Revisão

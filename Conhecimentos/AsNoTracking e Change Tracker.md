---
origem: claude
revisado: false
tipo: conceito
area: .NET / EF Core
projetos: [cash-flow]
criado: 2026-12-01
---
# AsNoTracking e Change Tracker

## O que é
- **Change Tracker**: a "lista de vigiados" do [[DbContext]]. Quando uma consulta traz uma entidade, o EF
  **guarda uma cópia dos valores originais** (snapshot) e passa a rastreá-la.
- **`AsNoTracking()`**: avisa o EF que a consulta é só de leitura. Ele traz os dados **sem guardar a cópia**
  e sem rastrear.

## Por que existe / que problema resolve
O rastreamento é o que faz o `SaveChanges` funcionar sozinho. No `SaveChanges`, o EF compara cada entidade
rastreada com a cópia original e monta o `UPDATE` só do que mudou. Você não escreve SQL de update.

Esse trabalho custa memória e CPU. Numa consulta que só devolve dados para a tela, ninguém vai salvar nada,
e a cópia é desperdício. O `AsNoTracking` corta esse custo.

A ordem é:
1. **Consulta**: guarda a cópia (com rastreamento).
2. Você altera as propriedades.
3. **`SaveChanges`**: compara com a cópia e gera o SQL.

## Como aparece no código
No [[cash-flow]], o repositório separa leitura de escrita
(`src/CashFlow.Infrastructure/DataAccess/Repositories/Expenses/ExpenseRepository.cs`, commit `a1427e3`):

```csharp
// Leitura: só devolve para a API, então sem rastreamento
public async Task<List<Expense>> GetAll()
    => await _dbContext.Expenses.AsNoTracking().ToListAsync();

// Escrita: busca COM rastreamento, porque vai excluir
var result = await _dbContext.Expenses.FirstOrDefaultAsync(expense => expense.Id == id);
_dbContext.Expenses.Remove(result);
```

## Pontos de atenção
- **Alteração some em silêncio.** Buscou com `AsNoTracking`, mudou `pedido.Status` e chamou `SaveChanges`?
  Nada vai para o banco e **não dá erro**: o EF não sabe que a entidade existe. Para salvar, busque sem
  `AsNoTracking` ou chame `db.Pedidos.Update(pedido)`. O `Update` passa a rastrear a entidade e marca
  todas as colunas como alteradas.
- **`Remove` é diferente.** Se a entidade não está rastreada, o `Remove` passa a rastreá-la já marcada para
  excluir, e o `DELETE` sai normalmente. Mesmo assim, buscar com rastreamento quando vai escrever é o hábito
  mais seguro.
- **Mesma chave duas vezes dá erro.** Se o contexto já rastreia o pedido 5 e você chama `Update` ou `Remove`
  com outra instância do pedido 5 (vinda de um `AsNoTracking`), o EF lança exceção.
- **`Find` olha o Change Tracker primeiro.** Se a entidade com aquela chave já está rastreada, ele devolve sem
  ir ao banco. O `FirstOrDefault` sempre consulta.
- Regra prática: **leitura para a tela → `AsNoTracking`; vai alterar → com rastreamento.**

## Com minhas palavras
_(escrito por mim, não pelo Claude)_

## Relacionados
- [[DbContext]]
- [[Unit of Work]]
- [[Repository Pattern]]
- [[async-await e CancellationToken]]

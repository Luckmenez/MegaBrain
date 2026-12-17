---
tipo: post-linkedin
tema: Consistência (o C do ACID)
status: pronto
publicado_em:
---
# Consistência: a planta e o fiscal

## Conceito
Carrossel de 10 slides, estilo editorial suíço (off-white, vermelho `#E2311D`, Archivo condensada).
Metáfora: o schema é a planta da obra e o banco é o fiscal, que só confere o que está desenhado nela.
As constraints são os itens da planta; a regra de negócio que não está na planta fica no código.
Série ACID: o A foi feito fora do registro; o próximo é o I (isolamento).

## Roteiro
Título do documento: Consistência, o C do ACID: o banco só confere o que está na planta

1. Capa: "A·C·I·D", "consis-tência.", "O banco só garante a regra que está na planta", planta com carimbo APROVADO.
2. Problema: "Saldo: −R$ 50. E ninguém deu erro." Tabela Contas + carimbo HTTP 200 OK.
3. Definição: de um estado válido para outro estado válido; rollback. Planta = schema, fiscal = banco.
4. Item 01, único: `HasIndex(c => c.Numero).IsUnique()` + SQL gerado + tentativa de INSERT repetido (NÃO PASSA).
5. Item 02, CHECK: `ToTable(t => t.HasCheckConstraint("CK_Conta_Saldo", "Saldo >= 0"))` + UPDATE com -50. Vale para todo mundo que grava.
6. Item 03, FK + obrigatório: `HasOne/HasForeignKey/IsRequired/OnDelete(Restrict)` + INSERT com ContaId 999.
7. Migration: "Sem migration, o fiscal não sabe." Diagrama No C# → Migration → Banco; dado antigo inválido faz a migration falhar.
8. Virada: "O fiscal aprovou. A escada dá na parede." `Transferir()` na entidade com `private set`, mesmo `SaveChangesAsync()`.
9. Quando barra: `try/catch (DbUpdateException)` → `Conflict` (409). SaveChanges = uma transação.
10. Resumo: na planta / fora da planta / juntos; C ≠ CAP ≠ consistência eventual; pergunta; próximo: o I.

## Texto do post (escrito pelo Lucas)
Você garante a consistência dos seus dados?

Continuando a série ACID, hoje falamos sobre o C: consistência.

A boa notícia é que os bancos relacionais trazem as ferramentas para a maior parte disso de bandeja. O lado ruim é que, do acrônimo ACID, esse é o conceito que mais vai depender da aplicação para funcionar como deve. Vamos entender?

Cada transação leva o banco de um estado válido para outro estado válido. Se ela não for aceita, tudo é desfeito com um rollback e o banco volta ao último estado válido. Nós dizemos ao banco o que é regra, e se pelo menos uma não passar, nada passa.

Essas regras são as constraints. É aqui que podemos definir que o saldo de um cliente não pode ser menor que zero, ou que duas contas não podem ter o mesmo número.

Em resumo, as constraints são a planta da casa, e o próprio banco é o fiscal que aprova ou reprova. Na maioria dos ORMs você cria essas regras de maneira bem fácil: configura no código e aplica uma migration.

Apesar de as constraints evitarem a maioria dos erros, a aplicação ainda precisa cuidar de parte da regra de negócio. Como você garante que, em uma transferência do Cliente A para o Cliente B, não sejam debitados R$ 100,00 de um lado e creditados R$ 10,00 do outro? Isso é obrigação da aplicação.

Lembre-se: o banco só garante o que você contou para ele. O que não está na planta, o fiscal não confere.

No próximo post: e se duas transações rodarem ao mesmo tempo? Isso é o I, de isolamento.

E você? Já enfrentou algum problema de consistência de dados na sua carreira?

#dotnet #efcore #sql #BancoDeDados #ACID

## Revisão
Aceito (a pedido dele, o Claude montou a versão íntegra com as sugestões):
- "Saga ACID" → "série ACID" (Saga é outro padrão de consistência).
- "todos os bancos SQL" → "os bancos relacionais" (MySQL ignorava CHECK antes da 8.0.16).
- Exemplo do e-mail → "duas contas não podem ter o mesmo número" (bate com o carrossel).
- "engenheiro" → "fiscal" (mesma metáfora dos slides).
- "depósito" → "transferência", "debitados/creditados", sem "reais" depois de R$.
- Parágrafo da definição reescrito com as palavras dele; correções de português (possui, ORMs, rollback, "definir que").
- Gancho: a pergunta abre o post; "telefone sem fio" trocado por "o que não está na planta, o fiscal não confere"; linha puxando o I; tags #ACID e #BancoDeDados no lugar de #CONSISTENCIA.

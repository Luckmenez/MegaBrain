---
tipo: post-linkedin
tema: Problema N+1
status: pronto
publicado_em:
---
# O problema N+1 no caminhão do depósito

Registro: [[Posts do LinkedIn]]

## Conceito
O banco é um depósito e cada query é uma viagem de caminhão. **Sem JOIN**, a 1ª viagem traz só a lista de
pedidos e depois o caminhão volta ao depósito uma vez para cada cliente (1 + N). **Com JOIN**, uma viagem só
e o pedido já chega com o cliente. Estilo **isométrico**, em 2 faixas (sem × com) com contadores, código e
um post-it com o gancho do próximo post (modelo de leitura / CQRS).

Ângulo escolhido: texto agnóstico de linguagem (vale para qualquer ORM), com o código da arte em C# como
sinal da stack. O gancho aponta para o modelo de leitura, **não** para réplica de leitura (réplica não
resolve N+1, só muda o servidor das 101 queries). O post de [[LinkedIn/posts/2026-11-27 cqrs/post|CQRS]]
entra como a continuação.

## Roteiro
- **Título:** O problema N+1 · *1 query para buscar a lista + 1 query para cada item da lista*
- **Legenda:** "depósito = banco de dados · 1 viagem do caminhão = 1 query".
- **Sem JOIN** ("uma viagem por pedido"): app, estrada e depósito isométricos, caminhão laranja. Nota
  "pedidos" com 5 linhas (`#1 cliente: ?`) e o rótulo "1ª viagem: só a lista". Anotações: "o culpado: uma
  query dentro do `foreach` (ou lazy loading)" e "depois, 1 viagem para cada cliente". Contador "queries no
  banco" com "1 lista + 1 por cliente".
- **Com JOIN** ("uma viagem só"): mesmo cenário, caminhão verde-menta. Nota "pedidos + cliente" completa
  com ✓. Anotação: "pedido e cliente vêm juntos". Contador: 1.
- **Código:** `foreach` + `db.Clientes.Find(p.ClienteId)` (1 + N) × `db.Pedidos.Include(p => p.Cliente)` (1).
- **Post-it:** "e se o pedido já viesse montado do jeito da tela? → próximo post".
- **Animação (10 s):** em cima, a 1ª viagem traz a lista (1,15 s) e 5 viagens de 1,1 s preenchem um nome
  cada (contador 1 → 6); de 7,2 s a 8,2 s o contador gira até 101 com "com 100 pedidos: 101 idas ao banco!".
  Embaixo, uma viagem só e a nota completa em 1,3 s; depois fica parado.

## Texto do post (escrito pelo Lucas)

Quem já se deparou com isso sabe o problemão que dá, e o quão inofensivo ele parece da primeira vez.

O "problema do N+1" é quando você tem um laço `for` em volta de uma chamada ao banco de dados. A cada iteração, o serviço vai ao banco mais uma vez: 1 query para buscar a lista + 1 query para cada item dela. Com 100 pedidos, são 101 idas ao banco, espancando o banco de dados.

E nem sempre ele está à vista. Com lazy loading, basta acessar `pedido.Cliente` dentro do loop e o ORM faz a query escondido. Acontece com EF Core, Hibernate, Prisma, Sequelize, Django... nenhum está livre.

Uma simples linha de código pode acabar com a escalabilidade do seu banco e, consequentemente, do seu serviço inteiro. São 101 idas e voltas pela rede, e o usuário sente cada uma delas. Se o seu banco cobra por requisição, como o Cosmos DB ou o DynamoDB, imagina o prejuízo!

A saída é trazer tudo de uma vez só: um JOIN. Todo ORM tem o seu jeito de pedir isso: no EF Core é o `Include`, no Prisma é o `include`, no Hibernate é o `JOIN FETCH`. Uma ida ao banco, e o pedido já chega com o cliente.

E se, em vez de juntar as tabelas a cada leitura, o pedido já estivesse montado do jeito que a tela precisa? Esse é o assunto do próximo post.

Vocês já chegaram a se deparar com alguma implementação dessas?

#EFCore #SQL #Performance #dotnet

## Revisão
- Faltavam a solução (JOIN / `Include`) e o gancho do próximo post, que a arte já prometia: aceito.
- Lazy loading como o N+1 escondido (explica o "parece inofensivo"): aceito.
- Cobrança só vale para banco cobrado por requisição (Cosmos DB, DynamoDB); latência como argumento: aceito.
- Português: gancho mais curto, cortar os dois "literalmente", quebrar frases longas, "imagina o prejuízo!": aceito.
- Pedido dele: texto agnóstico de linguagem (outros ORMs citados), mantendo hashtags e arte em C#.
- Lembrete: o LinkedIn não formata crases; tirar antes de colar se quiser texto limpo.

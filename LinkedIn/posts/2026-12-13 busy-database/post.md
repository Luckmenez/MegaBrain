---
tipo: post-linkedin
tema: Busy Database × Extraneous Fetching
status: pronto
publicado_em:
---
# Busy Database × Extraneous Fetching: os dois extremos

## Conceito
Carrossel (10 slides), estilo dark tech, sem metáfora. Os dois anti-patterns como os dois extremos
da mesma decisão (onde processar os dados), num eixo banco ↔ aplicação, cada um com sintoma e código
antes × depois. Título do documento no LinkedIn: "Busy Database × Extraneous Fetching: os dois extremos".

## Roteiro
1. Capa: "Seu banco trabalha demais. Ou de menos." + os dois termos + arrasta →
2. O dilema: onde processar os dados? Eixo banco faz tudo ↔ app faz tudo, com o ponto certo no meio
3. Busy Database: o banco faz trabalho que não é acesso a dados; sintoma (CPU do banco no limite, API folgada); o banco é o mais difícil e caro de escalar
4. Código: SQL montando XML e formatando moeda × `SELECT id, total`
5. Extraneous Fetching: a aplicação busca dados demais e processa em memória; sintoma (rede e memória no alto, banco lendo a tabela toda)
6. Código (EF Core): `.ToList()` antes do `Where/Sum` × `Where/Sum` traduzidos para SQL
7. A pergunta certa: é uma operação sobre um conjunto de dados? sim → fica no banco; não → sai
8. Regra prática: tabela fica no banco × sai do banco
9. Resumo em três linhas
10. Fechamento: "Qual dos dois você já encontrou em produção?"

Tags: #dotnet #sql #performance

## Texto do post (escrito pelo Lucas)
Já ouvir o ditado "a dose faz o veneno"?

Hoje eu vim trazer dois anti-patterns que basicamente são os opostos um do outro, e que por mais diferentes que sejam podem causar o mesmo dano na sua aplicação.

Hoje trouxe dois assuntos: Busy Database e Extraneous Fetching, o spoiler é que os dois acontecem ao errar o local onde processamos os dados.

O Busy Database ocorre quando o banco passa a fazer trabalho que não é acesso a dados, como formatar, montar JSON ou rodar loop. O grande problema é que o banco de dados é um componente muito difícil e caro de escalar, então colocar processamento pesado em procedures, ou formatar a resposta direto no banco, pesa na arquitetura inteira da sua aplicação.

Em contrapartida, o Extraneous Fetching ocorre quando decidimos realizar na aplicação tarefas que são de responsabilidade do banco de dados. A aplicação busca dados demais e onera a rede e a memória, filtrando em memória, na aplicação. O banco de dados é otimizado para fazer esse tipo de trabalho: um WHERE no banco, ainda mais com índice, quase sempre sai mais barato do que trazer tudo e filtrar na aplicação.

Para quem usa o Entity Framework, cuidado com aquele "ToList()" antes do "Where", o comportamento dele é justamente a filtragem de uma lista do lado da aplicação!

A grosso modo, a melhor maneira de tomar essa decisão é se perguntar antes da implementação: "Esse trabalho é uma operação sobre um conjunto de dados?" Se a resposta for sim, a chance é grande de que isso deva ficar no banco. Do contrário, provavelmente você deverá implementar na aplicação.

Qual dos dois você já encontrou em produção? Deixa aqui nos comentários!

#dotnet #sql #performance #efcore #arquitetura

## Revisão
- Definição do Busy Database: trocar "regras de negócio / responsabilidade do banco é CRUD" por "trabalho que não é acesso a dados" (aceito)
- Critério de decisão: trocar "trânsito de dados" por "operação sobre um conjunto de dados" (aceito)
- Suavizar "procedures são péssimas" e "garanto que um WHERE gasta menos" (aceito)
- "filtragens direto no servidor" → "filtrando em memória, na aplicação" (aceito)
- "Extraneous Fetch" → "Extraneous Fetching"; "O Grande", "Banco"; "e onerando" (aceito)
- Hashtags: #Arquitecture → #arquitetura, #EF → #efcore, alinhar com o rodapé (aceito)
- Fechar com a mesma pergunta do último slide (aceito)
- Juntar os dois parágrafos "Hoje..." (não aceito: escolha de estilo)
- "Já ouvir" → "Já ouviu" (pendente)
- Parágrafo do ToList() (adicionado pelo Lucas): sugerido deixar claro que o ToList() traz a tabela inteira para a memória (opcional)

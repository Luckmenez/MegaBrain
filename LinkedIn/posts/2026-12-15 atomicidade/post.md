---
tipo: post-linkedin
tema: Atomicidade (série ACID)
status: rascunho
publicado_em:
origem: claude
revisado: false
---
# Atomicidade: tudo ou nada

## Conceito
Carrossel (7 slides), estilo bento, sem metáfora. Primeiro post de uma série sobre ACID:
quatro cuidados para não deixar dado pela metade.

## Roteiro
1. Capa: "atomicidade." + "O pedido foi salvo. O estoque, não." (PostgreSQL · Série ACID 1/4)
2. O problema: três escritas soltas, uma falha no meio e o banco fica pela metade
3. Cuidado 01: juntar o que acontece junto (uma transação, um commit)
4. Cuidado 02: falhou no meio, rollback de tudo; a cilada do `catch` que engole a exceção
5. Cuidado 03: gateway fica fora da transação (pendente, cobra, confirma ou compensa)
6. Cuidado 04: dois bancos, outbox + worker, com consumidor idempotente
7. Resumo dos quatro cuidados + pergunta

Tags do rodapé: #acid #postgresql #backend

## Texto do post (escrito pelo Lucas)
Já ouviu falar sobre ACID? E se já ouviu, sabe como aplicar?

ACID é um acrônimo com conceitos relacionados a banco de dados SQL, onde cada sigla faz menção a um dos conceitos que vou explicando em uma série de posts.

Atomicidade é a maneira de garantir que tudo seja executado como uma operação única, fazendo com que o banco garanta que ou tudo seja salvo, ou nada seja salvo.

Existem várias maneiras para garantir a Atomicidade, e dependendo da sua arquitetura pode haver mais ou menos cuidados a se tomar.

1. Várias escritas, um só commit

Ao trabalhar com banco de dados relacional, fatalmente você precisará realizar escritas em várias tabelas relacionadas do mesmo banco. Para garantir isso nós precisamos preparar todos os dados e fazer o commit apenas quando todos os dados estiverem prontos, se esse commit falhar por algum motivo, o banco continua consistente.

2. Rollback em tudo que der erro

Ao utilizar a maioria dos frameworks como Entity Framework, Prisma, TypeORM isso acontece sem que você precise se preocupar, mas é bom entendermos como isso funciona no banco de dados. Essa prática reafirma o ponto de "Ou tudo é salvo, ou nada é salvo".

3. Gateways

Considere um gateway de pagamento: é preciso lidar com uma parte do sistema que você não controla completamente. A maneira de garantir é deixar o pedido como pendente antes da cobrança e, depois dela, confirmar se foi aprovado ou cancelar e estornar se foi recusado (compensação). O rollback não alcança uma cobrança externa.

4. Escrita em mais de um banco
A maneira mais fácil aqui é criar um outbox para lidar com o Dual Write: na mesma transação, você grava o dado e registra numa tabela outbox as ações que precisam ir para o outro banco. Um worker lê essa tabela e publica num broker como o Kafka, que guarda os logs por um tempo, e o outro banco consome dali.

E você, já conhecia essas maneiras de manter a atomicidade?

#SQL #ACID #POSTGRES

## Revisão
- Itens 1, 3 e 4 corretos tecnicamente na última versão
- "cada sigla" → "cada letra" (pendente)
- "TypeORM isso acontece" → "TypeORM, isso acontece" (pendente)
- "que vou explicando": pode ficar, questão de gosto
- Hashtags: opcional usar #postgresql, como no rodapé do carrossel

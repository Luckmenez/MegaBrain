---
revisado: false
tipo: indice
---
# Posts do LinkedIn

Material de apoio visual dos meus posts no estilo desenhado à mão: infográficos animados ou
carrosséis (PDF).
O fluxo e as regras estão na skill [[Skills/criar-post-linkedin/SKILL|criar-post-linkedin]]
(carrossel em [[Skills/criar-post-linkedin/carrossel|carrossel]]).
Eu penso no tema, a gente cria a arte e eu escrevo o texto (o Claude só revisa).

Cada post tem uma pasta em `LinkedIn/posts/AAAA-MM-DD tema/` com `arte.html` (a animação) ou
`carrossel.html` (os slides) e `post.md` (conceito, roteiro, texto). O vídeo, o GIF e o PDF não vão
para o git: gere de novo com o `gravar.mjs` ou o `carrossel.mjs`.

## Registro

Antes de propor um post novo, o Claude lê esta tabela para **não repetir** metáfora e para não usar
o mesmo **estilo** do último post do mesmo formato. Cada formato tem os seus estilos:
- animação (desenhado à mão): caderno, lousa, blueprint, pôster retrô, isométrico, post-its;
- carrossel (moderno): mono minimalista, dark tech, editorial suíço, brutalista, bento.

| Data | Tema | Formato | Metáfora | Estilo | Layout | Destaque | Status |
|---|---|---|---|---|---|---|---|
| 2026-11-16 | [[LinkedIn/posts/2026-11-16 unit-of-work/post\|Unit of Work]] | animação | carrinho de supermercado e caixa | caderno | 2 faixas (sem × com) + código | teal + mostarda | publicado 2026-11-16 |
| 2026-11-16 | [[LinkedIn/posts/2026-11-16 tempos-de-vida-di/post\|Tempos de vida na DI]] | animação | copo, caneca e garrafa do escritório | lousa | 3 colunas + contadores + código | azul-céu + rosa (giz) | rascunho |
| 2026-11-18 | [[LinkedIn/posts/2026-11-18 fitness-functions/post\|Fitness functions]] | animação | calibre "passa / não passa" de fábrica | blueprint | objeto central (esteira + calibre) + anexo de código | branco + verde/vermelho de status | publicado (data a confirmar) |
| 2026-11-27 | [[LinkedIn/posts/2026-11-27 cqrs/post\|CQRS]] | animação | quadro do detetive: fichas, barbantes (JOIN) e ficha-resumo | post-its | 2 colunas (sem × com) + contadores + ficha de definição | vermelho do barbante + amarelo dos post-its | rascunho |
| 2026-12-01 | [[LinkedIn/posts/2026-12-01 ef-core-mitos/post\|EF Core: 5 mitos e verdades]] | carrossel (8 slides) | sem metáfora (carimbos MITO/VERDADE) | brutalista | capa + 5 cards de mito/verdade com código + resumo + pergunta | amarelo + preto + vermelho do carimbo | pronto |
| 2026-12-05 | [[LinkedIn/posts/2026-12-05 n-mais-1/post\|Problema N+1]] | animação | caminhão do depósito (1 viagem = 1 query) | isométrico | 2 faixas (sem × com) + contadores + código + post-it do gancho | laranja + verde-menta | pronto |
| 2026-12-07 | [[LinkedIn/posts/2026-12-07 read-model/post\|Read model (carrossel)]] | carrossel (9 páginas) | painel de embarque do aeroporto | pôster retrô | carrossel de 9 páginas | preto + amarelo de painel | rascunho |
| 2026-12-10 | [[LinkedIn/posts/2026-12-10 rag/post\|RAG]] (autoria: Keylla, caso único) | animação | prova com consulta (fichário e fichas na mesa) | caderno | diagonal sem × com + folha de prompt | azul-caneta + marca-texto verde-limão | rascunho |
| 2026-12-13 | [[LinkedIn/posts/2026-12-13 busy-database/post\|Busy Database × Extraneous Fetching]] | carrossel (10 slides) | sem metáfora (eixo banco ↔ aplicação) | dark tech | capa + eixo dos 2 extremos + definição/sintoma e código de cada + pergunta + tabela + resumo + pergunta | verde-limão + vermelho de erro | pronto |
| 2026-12-15 | [[LinkedIn/posts/2026-12-15 atomicidade/post\|Atomicidade (série ACID)]] | carrossel (7 slides) | sem metáfora (cards) | bento | capa + problema + 4 cuidados + resumo com pergunta | azul + vermelho de erro | rascunho |
| 2026-12-17 | [[LinkedIn/posts/2026-12-17 consistencia/post\|Consistência (C do ACID)]] | carrossel (10 slides) | a planta da obra e o fiscal (schema × banco) | editorial suíço | capa + problema + definição + 3 itens da planta com código + migration + regra no código + rollback + resumo | vermelho `#E2311D` + carimbo | pronto |

## Ideias de tema
- async/await: o garçom que atende outras mesas enquanto a cozinha prepara
- Injeção de dependência (série):
  - por que usar DI: o chef e o fornecedor (diagonal antes/depois)
  - trocar a implementação nos testes: ensaio e estreia no teatro (objeto central)

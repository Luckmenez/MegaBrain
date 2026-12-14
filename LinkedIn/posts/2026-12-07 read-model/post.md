---
tipo: post-linkedin
tema: Read model (banco de leitura)
formato: carrossel
status: rascunho
publicado_em:
---
# O pedido já pronto pra tela

Continuação do post do [[LinkedIn/Posts do LinkedIn|N+1]], que terminou com o gancho: "e se o pedido
já estivesse montado do jeito que a tela precisa?".

## Conceito
- **Metáfora:** painel de embarque do aeroporto. Ninguém liga para cada companhia aérea: todo mundo olha o
  painel, que já está montado. Quando o voo muda, alguém atualiza o painel uma vez.
- **Formato:** carrossel (PDF, 9 páginas de 1080×1350), não arte animada: o tema tem sequência (problema,
  ideia, atualização, custo, quando usar). O "momento" da animação (plaquinhas virando) virou 3 linhas na página 6.
- **Estilo:** pôster retrô (creme + preto + amarelo de painel, impressão desalinhada). Anton nos títulos,
  Kalam nas anotações, JetBrains Mono no código (sem ligaduras).
- Arquivo: `carrossel.html`. PDF: `node ~/.claude/megabrain/Skills/criar-post-linkedin/ferramentas/carrossel.mjs "<pasta>/carrossel.html"`

## Roteiro (aprovado)
1. **Capa:** "O pedido já pronto pra tela", "um banco só para a leitura", painel com 3 pedidos. Nota: "lido dez mil vezes por dia".
2. **O problema:** "Toda vez que a tela abre…" 4 tabelas ligadas por JOIN, "×10.000 aberturas por dia". Nota: "mesmo com JOIN, monta tudo de novo, toda vez".
3. **A metáfora:** "Ninguém liga pra companhia aérea". Painel de voos, prédios de origem (voos, portões, cias), passageiros olhando. Notas: "alguém atualiza o painel uma vez", "todo mundo só olha o painel".
4. **Dois bancos, dois papéis:** escrita (SQL, normalizado, "cada dado num lugar só") → leitura (ex.: MongoDB, documento pronto). Notas: "um documento = uma linha da tela", "busca sem JOIN".
5. **A verdade mora na escrita:** SQL com coroa, painel apagado com carimbo "RECONSTRÓI". Nota: "o de leitura é só cópia: se quebrar, refaz a partir da escrita".
6. **Quando algo muda (outbox):** banco de escrita com `Clientes` + `Outbox` (envelope `ClienteRenomeado`) na mesma transação; carteiro = processo de fundo ("tenta até entregar"); painel antes / virando / depois ("ANA" → "ANA SOUZA").
7. **O preço:** post-its: dado duplicado (300 documentos, 300 updates), defasagem (consistência eventual), mais peças (dois bancos, outbox, processo de fundo).
8. **Vale ou não vale?** Vale: listagens, busca, relatórios, tela lida muito mais do que alterada. Não vale: saldo ao pagar, estoque ao fechar compra, sistema pequeno, quando o JOIN já resolve. Nota: "comece pelo JOIN; separe a leitura quando a tela pedir".
9. **No código:** escrita (cliente + outbox na mesma transação), processo de fundo (`UpdateManyAsync` no Mongo), leitura (`Find` sem JOIN). Notas: "escreve uma vez, lê pronto dez mil vezes", "e aí, você já separou leitura e escrita?".

## Pontos técnicos combinados
- Banco de leitura **pode ser** um MongoDB (ex.), não precisa ser: uma tabela/view no mesmo SQL já é read model.
- A fonte da verdade é o banco de escrita; o de leitura é descartável e pode ser reconstruído.
- O outbox (para evitar dual write) é explicado no texto pelo Lucas. Atenção na revisão: o outbox entrega
  **pelo menos uma vez**, então a projeção precisa ser idempotente (o `Set` do nome é; um contador não seria).

## Texto do post (escrito pelo Lucas)

## Revisão

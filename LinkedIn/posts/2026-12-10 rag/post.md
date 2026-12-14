---
tipo: post-linkedin
tema: RAG (Retrieval-Augmented Generation)
autoria: Keylla
status: rascunho
publicado_em:
---
# RAG: a prova com consulta

> **Autoria: Keylla.** Caso único, a pedido do Lucas: o rodapé da arte leva o nome dela, não o dele.
> Não se repete; os próximos posts voltam com a assinatura `Lucas Menezes`.

## Conceito
- **Metáfora:** prova com consulta. O aluno (modelo) sabe muita coisa, mas não leu a sua apostila. Sem
  consulta, inventa com confiança; com consulta, puxa as fichas certas do fichário e responde citando a fonte.
- **Estilo:** caderno (Bowlby One + Architects Daughter), destaque azul-caneta + marca-texto verde-limão.
- **Layout:** diagonal. Em cima, "sem RAG"; embaixo, "com RAG" com fichário, fichas na mesa, folha de prompt e resposta.
- **Animação (10 s):** pergunta → "30 dias!" riscado ("era 7 dias", "inventou!") → gaveta abre, 3 fichas vão
  para a mesa (ficha 12 por último) → prompt preenchido linha a linha → "7 dias corridos" + `fonte: ficha 12`.

## Roteiro (aprovado)
- Título "RAG: a prova com consulta"; subtítulo "o modelo não estudou a sua apostila".
- Pergunta: "Qual o prazo para devolver um produto?".
- Passos: 1 chega a pergunta · 2 busca as fichas mais parecidas (pelo sentido) · 3 fichas + pergunta vão
  juntas para o modelo (prompt) · 4 responde citando a fonte.
- Notas: "fichas guardadas pelo significado: `embedding`", "ficha errada na mesa = resposta errada",
  "o modelo não aprendeu nada novo: só leu o que estava na mesa".

## Pontos técnicos
- RAG não treina nem muda o modelo: coloca trechos recuperados no prompt.
- "Mais parecidas" e não "sempre vetorial": existe busca por palavra-chave e híbrida.
- Diminui alucinação, não zera: busca errada = resposta errada.

## Texto do post

## Revisão

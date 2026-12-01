# Carrossel (PDF) para o LinkedIn

Parte da skill [[Skills/criar-post-linkedin/SKILL|criar-post-linkedin]]. Leia quando o formato escolhido
na parada 1 for **carrossel**. As paradas 0, 1 e 4 e as regras do `SKILL.md` (autoria, cara de feito à
mão, estilos, legibilidade) continuam valendo. Este arquivo troca as paradas 2 e 3.

No LinkedIn, carrossel é um **documento PDF**: cada página vira um slide que a pessoa arrasta.
Não tem animação. O que prende é a **sequência**: cada slide deixa uma pergunta que o próximo responde.

## Quando escolher carrossel (e não animação)

| Animação | Carrossel |
|---|---|
| Uma ideia que se explica com **um movimento** (a fila andando, o erro acontecendo) | Um raciocínio em **passos** (1, 2, 3...) |
| Comparação sem × com que cabe numa tela | Muitas partes: "5 erros", checklist, camadas, ciclo de vida |
| Pouco código (uma linha, um nome) | Código que precisa ser lido: antes e depois, passo a passo |
| Ver de relance no feed | Salvar para consultar depois |

Na parada 1, cada um dos 3 conceitos diz o **formato** (animação ou carrossel) e por quê. Pode
propor o mesmo tema nos dois formatos para ele escolher.

## Parada 2 (carrossel): roteiro dos slides

Em texto, antes de desenhar:

- **Título do documento**: o LinkedIn pede um título ao subir o PDF e mostra em cima do carrossel.
  Curto, com o termo técnico.
- **Slide por slide** (de 6 a 10): o título do slide, o texto (no máximo ~30 palavras), o desenho e a
  anotação à mão em vermelho.
- A **metáfora atravessa o carrossel**: o mesmo objeto aparece em todos os slides, mudando de estado
  (o carrinho vazio, enchendo, no caixa). Não troque de metáfora no meio.

Estrutura que funciona:

1. **Capa (gancho)**: o termo técnico grande + uma promessa ou pergunta ("Por que seu `SaveChanges`
   roda 5 vezes?"). Indicação de arrastar (`arrasta →`). Sem texto corrido.
2. **O problema**: a dor que o leitor já sentiu, na metáfora.
3. **Miolo (3 a 6 slides)**: uma ideia por slide. Passos numerados quando houver ordem.
4. **O código** (opcional, 1 ou 2 slides): no máximo ~8 linhas por slide, a linha que importa marcada
   em vermelho. Antes e depois em slides separados ou lado a lado se couber em 26 px.
5. **Resumo**: a ideia inteira em 3 linhas, para quem só quer salvar.
6. **Fechamento**: uma pergunta para comentar ou "salva para consultar". Nada de "me siga",
   "comenta EU QUERO" ou pedido de engajamento forçado.

Confira a explicação técnica slide a slide. **Pare aqui.**

## Parada 3 (carrossel): slides

1. Crie `LinkedIn/posts/AAAA-MM-DD tema/carrossel.html` a partir de
   `Skills/criar-post-linkedin/ferramentas/modelo-carrossel.html`. Cada slide é um
   `<svg class="slide">` de 1080×1350 (o mesmo 4:5 da animação).
2. Gere as fotos e o PDF (alguns segundos):
   ```
   node ~/.claude/megabrain/Skills/criar-post-linkedin/ferramentas/carrossel.mjs "<pasta do post>/carrossel.html"
   ```
   Saem `carrossel-01.png`, `carrossel-02.png`... (uma por slide, para conferir) e `carrossel.pdf`
   (para subir no LinkedIn).
3. **Olhe todas as fotos** antes de mandar: texto sobreposto, algo saindo da página, slide com texto
   demais, numeração certa, e se a capa se entende sozinha (é a única que todo mundo vê).
4. Mande o PDF e as fotos (SendUserFile). **Pare aqui** e ajuste o que ele pedir.

Depois siga a parada 4 do `SKILL.md`. No `post.md`, o roteiro é o dos slides.

## Regras do carrossel

- **Um sistema visual para todos os slides**: mesmo fundo, mesmas fontes, mesmo lugar para o título,
  a numeração e o rodapé. O que muda é o conteúdo. Slides com cara diferente parecem de outro post.
- **Assinatura**: rodapé `Lucas Menezes` + tags em todos os slides, setas e anotações em vermelho, e
  o número do slide (`3/8`) no rodapé. O modelo numera sozinho.
- **Texto maior que na animação**: título do slide com 64 px ou mais, texto com no mínimo 32 px,
  código com no mínimo 26 px. Se não couber, o slide tem ideia demais: divida em dois.
- **Respiro**: no máximo um bloco de texto + um desenho por slide.
- **A capa vende o carrossel**: só o termo, a promessa e o desenho principal. Nada de lista.
- O último slide não repete a capa.
- O estilo entra no rodízio junto com as animações: não repita o estilo do post anterior, seja
  animação ou carrossel.

**Técnico**
- Filtros e desenhos reutilizáveis ficam no `<svg>` escondido do topo do modelo e valem para todos
  os slides (`url(#rough)`, `<use href="#carrinho">`).
- O script tira uma foto de cada `.slide` e monta o PDF com essas fotos. Assim o PDF fica igual ao
  que você conferiu (filtro, textura e fonte não mudam na impressão).
- **Git**: `carrossel.html` vai para o vault. `carrossel.pdf` e os `png` ficam fora (são gerados de
  novo com o `carrossel.mjs`).

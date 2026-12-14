# Carrossel (PDF) para o LinkedIn

Parte da skill [[Skills/criar-post-linkedin/SKILL|criar-post-linkedin]]. Leia quando o formato escolhido
na parada 1 for **carrossel**. As paradas 0, 1 e 4 do `SKILL.md` continuam valendo, assim como as regras
de autoria, de exemplos genéricos e de legibilidade. Este arquivo troca as paradas 2 e 3 e tem **estilos
próprios**: o desenhado à mão é da animação. O carrossel usa visual moderno (editorial e tech).

No LinkedIn, carrossel é um **documento PDF**: cada página vira um slide que a pessoa arrasta.
Não tem animação. O que prende é a **sequência**: cada slide deixa uma pergunta que o próximo responde.

## Quando escolher carrossel (e não animação)

| Animação | Carrossel |
|---|---|
| Uma ideia que se explica com **um movimento** (a fila andando, o erro acontecendo) | Um raciocínio em **passos** (1, 2, 3...) |
| Comparação sem × com que cabe numa tela | Muitas partes: "5 erros", checklist, camadas, ciclo de vida |
| Pouco código (uma linha, um nome) | Código que precisa ser lido: antes e depois, passo a passo |
| Ver de relance no feed | Salvar para consultar depois |

Na parada 1, cada um dos 3 conceitos diz o **formato** (animação ou carrossel) e por quê. No carrossel,
diga também o **estilo** (tabela abaixo). Pode propor o mesmo tema nos dois formatos para ele escolher.

## Estilos: assinatura fixa, estilo que roda

Usar sempre o mesmo visual parece falta de criatividade, e o que se repete no feed é ignorado. Mas quem
segue o Lucas precisa reconhecer o post sem ler o nome. Então:

- **Fixo (assinatura)**: o rodapé com `Lucas Menezes`, as tags e a numeração (`3/8`), sempre embaixo,
  em todos os slides e em todos os estilos.
- **Roda**: o estilo inteiro (fundo, fontes, cores, composição). **Nunca o mesmo estilo em dois
  carrosséis seguidos** (confira a coluna "Estilo" de `LinkedIn/Posts do LinkedIn.md`).
- Dentro de um carrossel, o estilo é um só: todos os slides com o mesmo sistema visual.

| Estilo | Cara | Fontes (Google Fonts) | Bom para |
|---|---|---|---|
| **Mono minimalista** | fundo branco, preto e um azul elétrico (`#2B50FF`), número do passo gigante, muito espaço vazio | Inter Tight + Inter | passo a passo, uma ideia por slide |
| **Dark tech** | fundo preto com grade fina, verde-limão (`#C6FF3D`), código em janelas de editor com nome do arquivo | Space Grotesk + JetBrains Mono | código antes × depois, comandos, configuração |
| **Editorial suíço** | off-white com colunas visíveis, título enorme e condensado, vermelho (`#E2311D`), etiquetas em caixa alta no topo | Archivo (condensada) | assunto denso: arquitetura, camadas, conceito em partes |
| **Brutalista** | amarelo (`#FFE14D`) e preto, bordas grossas, sombra chapada, cards tortos, adesivo "MITO × VERDADE" | Archivo Black + Space Mono | mito × verdade, "5 erros", opinião forte |
| **Bento** | cinza-claro com cards arredondados (branco, preto e azul `#0A6CFF`), estilo página de produto | Plus Jakarta Sans + JetBrains Mono | comparar várias partes no mesmo slide, números, resumo |

Os 5 estão prontos em `ferramentas/modelo-carrossel.html`, cada um com a capa e um slide de código,
sobre o mesmo tema (async/await). Eles são **ponto de partida**: dá para mexer na cor de destaque e na
composição de um post para outro, desde que o estilo continue reconhecível.

Para ter cara de feito com cuidado (e não de template):
- Um ponto focal por slide e uma cor de destaque só. Hierarquia clara: título, texto, código.
- Evite: gradiente roxo-azul, glassmorphism, ícone genérico (engrenagem, cérebro, foguete), emoji no
  título, tudo centralizado.
- **Número só se for real.** Nada de "98% mais rápido" ou "2/100 threads" inventado para enfeitar:
  se não tiver medição ou fonte, use palavras ("parada" × "livre").

## Parada 2 (carrossel): roteiro dos slides

Em texto, antes de montar:

- **Título do documento**: o LinkedIn pede um título ao subir o PDF e mostra em cima do carrossel.
  Curto, com o termo técnico.
- **Slide por slide** (de 6 a 10): o título do slide, o texto (no máximo ~30 palavras) e o elemento
  visual (código, diagrama simples, comparação, número grande).
- **Metáfora é opcional.** Se houver uma, ela atravessa o carrossel inteiro. Em carrossel técnico,
  diagrama limpo e código bem marcado costumam explicar melhor.

Estrutura que funciona:

1. **Capa (gancho)**: o termo técnico grande + uma promessa ou pergunta ("Sua API não está lenta. Ela
   está esperando."). Indicação de arrastar (`arrasta →`). Sem texto corrido.
2. **O problema**: a dor que o leitor já sentiu.
3. **Miolo (3 a 6 slides)**: uma ideia por slide. Passos numerados quando houver ordem.
4. **O código** (opcional, 1 ou 2 slides): no máximo ~8 linhas por slide, com a parte que importa na
   cor de destaque. Antes e depois no mesmo slide se couber com 26 px ou mais.
5. **Resumo**: a ideia inteira em 3 linhas, para quem só quer salvar.
6. **Fechamento**: uma pergunta para comentar ou "salva para consultar". Nada de "me siga",
   "comenta EU QUERO" ou pedido de engajamento forçado.

Confira a explicação técnica slide a slide. **Pare aqui.**

## Parada 3 (carrossel): slides

1. Copie `Skills/criar-post-linkedin/ferramentas/modelo-carrossel.html` para
   `LinkedIn/posts/AAAA-MM-DD tema/carrossel.html`. Apague os estilos que não vai usar (os `<section>`
   e o bloco de CSS de cada um) e crie os slides a partir dos 2 de exemplo do estilo escolhido.
   Cada slide é um `<section class="slide ESTILO">` de 1080×1350 (o mesmo 4:5 da animação).
2. Gere as fotos e o PDF (alguns segundos):
   ```
   node ~/.claude/megabrain/Skills/criar-post-linkedin/ferramentas/carrossel.mjs "<pasta do post>/carrossel.html"
   ```
   Saem `carrossel-01.png`, `carrossel-02.png`... (uma por slide, para conferir) e `carrossel.pdf`
   (para subir no LinkedIn). Para conferir um ajuste sem refazer tudo, passe os números dos slides
   (ex.: `... carrossel.html 2 5`): saem só essas fotos, sem o PDF.
3. **Olhe todas as fotos** antes de mandar: texto quebrando ou vazando do card, algo saindo da página,
   slide com texto demais, numeração certa, e se a capa se entende sozinha (é a única que todo mundo vê).
   Em slide desenhado em SVG, confira também: acento do título encostando na linha de cima, nota saindo
   pela direita, `1` na letra de mão parecendo `l` (escreva por extenso) e ligaduras do JetBrains Mono
   (`=>` vira `⇒`: desligue com `font-variant-ligatures: none`).
4. Mande o PDF e as fotos (SendUserFile). **Pare aqui** e ajuste o que ele pedir.

Depois siga a parada 4 do `SKILL.md`. No `post.md`, o roteiro é o dos slides.

## Regras do carrossel

- **Texto maior que na animação**: título do slide com 64 px ou mais, texto com no mínimo 32 px,
  código com no mínimo 26 px. Se não couber, o slide tem ideia demais: divida em dois.
- **Respiro**: no máximo um bloco de texto + um elemento visual por slide.
- **A capa vende o carrossel**: só o termo, a promessa e um elemento visual. Nada de lista.
- O último slide não repete a capa.

**Técnico**
- O script tira uma foto de cada `.slide` (um `<section>` do modelo ou um `<svg class="slide">` desenhado
  à mão, como em `LinkedIn/posts/2026-12-07 read-model/carrossel.html`) e monta o PDF com essas fotos.
  Se o HTML carrega fontes que só o SVG usa, exponha `window.pronto` (uma Promise) e o script espera por ela. Assim o PDF fica igual ao
  que foi conferido (fonte e efeito não mudam na impressão).
- A numeração é automática: `<span class="num">` no rodapé (`data-pad="2"` vira `03/08`).
- **Git**: `carrossel.html` vai para o vault. `carrossel.pdf` e os `png` ficam fora (são gerados de
  novo com o `carrossel.mjs`).

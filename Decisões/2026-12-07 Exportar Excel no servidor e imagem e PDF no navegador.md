---
origem: claude
revisado: false
tipo: decisao
projeto: cetsp-indicadores-termal
data: 2026-12-07
status: aceita
---
# Exportar Excel no servidor e imagem e PDF no navegador

## Contexto
A história TERMAL-43 pede o botão **Exportar** em todas as telas do [[cetsp-indicadores-termal]], com três
formatos: **Imagem JPG**, **PDF** e **Excel**. Cada arquivo leva cabeçalho (logo da CET, tela, período, faixa),
uma faixa azul e verde-limão e um rodapé com a fonte dos dados.

Duas restrições pesaram:
- **Critério 13:** a exportação não pode depender de sites de terceiros (a rede da CET pode bloquear tudo que não
  é o endereço do sistema).
- **A imagem tem que sair como a tela:** gráfico em SVG e cores em `oklch` (o Tailwind 4 usa `oklch`).

## Opções consideradas
1. **Tudo no servidor:** a API monta a imagem e o PDF (navegador sem tela no servidor, tipo Puppeteer).
2. **Tudo no navegador:** inclusive o Excel, montado em JavaScript.
3. **Excel no servidor, imagem e PDF no navegador.**

E, para a imagem no navegador: **html2canvas** × **html-to-image**.

## Decisão e porquê
**Opção 3, com html-to-image e jsPDF.**
- **O Excel precisa das mesmas contas da tela.** No servidor (ClosedXML), ele usa os mesmos casos de uso que a
  tela consulta: não existe uma segunda versão das regras em JavaScript para divergir.
- **A imagem já está pronta no navegador.** Desenhar de novo no servidor exigiria instalar um navegador no IIS da
  CET, que não instala nada (ver [[2026-12-03 Deploy do Termal no IIS da CET sem proxy]]).
- **html-to-image e não html2canvas:** a html-to-image usa o próprio navegador para desenhar (SVG
  `foreignObject`), então `oklch` e o gráfico saem iguais. A html2canvas reimplementa o CSS e não entende `oklch`.
- As duas bibliotecas ficam **instaladas no projeto** (sem CDN), o que atende ao critério 13. Um e2e bloqueia
  a rede para terceiros e confere que a exportação continua saindo.

## Consequências
- **Contrato por tela:** cada tela registra um `ExportacaoDaTela` (`web/src/lib/exportacao/contrato.ts`) com título,
  período, painéis, nome do arquivo e, quando tem, o Excel do servidor. Commit `30efc2e`.
- **A Tabela termal não é um print:** ela monta uma imagem própria fora da vista, com o período escolhido no menu
  (`ImagemDaTabelaTermal.tsx`, commit `0058f29`). O print da tela perdia os botões de data e cortava a rolagem.
- **Desempenho:** a html-to-image copia ~350 propriedades de estilo por elemento. A Tabela termal (mais de mil
  células) levava 15–20 s. Copiando só as propriedades que mudam o desenho, embutindo as fontes uma vez e pondo as
  variáveis CSS na raiz, caiu para ~4 s (commit `50230f5`).
- **Detalhes que custaram tempo:** o jsPDF não aceita `blob:` URL (usar `data:` URL); o Vite recarregava a página
  no primeiro `import()` dinâmico (resolvido com `optimizeDeps.include`).
- Registro técnico completo no repo: `docs/exportacao.md`.

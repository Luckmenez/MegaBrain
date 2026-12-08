---
name: boas-praticas
description: Boas práticas que o Claude segue ao escrever ou alterar código para o Lucas, em C# ou TypeScript (backend, front, testes, scripts). Use sempre que for implementar, corrigir, refatorar ou sugerir código, e antes de entregar um trecho de código numa revisão ou explicação. Também quando ele disser "segue as boas práticas", "escreve do meu jeito" ou "olha os padrões".
---

# Boas práticas

Regras que o Lucas quer ver no código que o Claude escreve. Valem para C# e TypeScript.
**O repositório vence:** se o projeto tem um padrão diferente (código existente, `.editorconfig`,
lint, `CLAUDE.md` do repo), siga o projeto e diga que fugiu daqui.

As regras de cada linguagem ficam nas notas de `Padrões/` do vault (`~/.claude/megabrain/Padrões/`).
Lá só vale item marcado `- [x]`. Esta skill traz as que valem em qualquer linguagem.

## Antes de entregar o código, confira

### 1. Nada de ternário encadeado
Não escreva ternário dentro de ternário (`a ? b : c ? d : e`, ou `x ? (y ? ... : ...) : ...`).
Um ternário de um nível só, curto, está ok.

Troque por uma destas saídas, na ordem em que costumam ficar mais claras:
- **Função separada** com `if` e retorno antecipado, um caso por bloco.
- **Mapa de chave para valor**: object literal no TypeScript, `Dictionary` ou `switch` expression no C#.
- **Variáveis com nome** para cada pedaço, montadas antes de usar.

*Por quê:* cada `? :` a mais obriga quem lê a guardar na cabeça todas as condições de cima para saber
em qual ramo está; com um objeto grande dentro do ramo, não dá para ver onde um caso termina.

Errado:
```tsx
useExportacaoDaTela(
  aba === 'comparacao-semanal'
    ? comparacao && !comparacaoAnterior ? { titulo: ..., paineis: [...] } : null
    : graficoDiario && !graficoAnterior ? { titulo: ..., paineis: [...] } : null,
);
```

Certo:
```tsx
function exportacaoDaComparacao() {
  if (!comparacao || comparacaoAnterior) return null;
  return { titulo: ..., paineis: [...] };
}

function exportacaoDoGraficoDiario() {
  if (!graficoDiario || graficoAnterior) return null;
  return { titulo: ..., paineis: [...] };
}

const exportacaoPorAba = {
  'comparacao-semanal': exportacaoDaComparacao,
  'grafico-diario': exportacaoDoGraficoDiario,
};

useExportacaoDaTela(exportacaoPorAba[aba]());
```

No C#, o mesmo caso vira `switch` expression ou métodos com `if` e `return`.

Caso real e mais detalhes: `Padrões/CSharp/Estilo de código.md`, seção "Condicionais".

## Ao fugir de uma regra
Se o projeto ou o caso pedir outra coisa, siga e diga em uma linha por quê.

## Regra nova
Quando o Lucas pedir outra boa prática "para você seguir também", acrescente aqui uma seção numerada
nova, com o porquê e um exemplo errado/certo, e o item correspondente na nota de `Padrões/` certa.

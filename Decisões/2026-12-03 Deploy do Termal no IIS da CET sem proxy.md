---
origem: claude
revisado: false
tipo: decisao
projeto: cetsp-indicadores-termal
data: 2026-12-03
status: proposta
---
# Deploy do Termal no IIS da CET sem proxy

## Contexto
O [[cetsp-indicadores-termal]] vai para a homologação no IIS da CET, e **quem faz o deploy é a própria CET**.
O primeiro pacote supunha dois sites no IIS: o front, que repassava `/api` para a API com **URL Rewrite + ARR**,
e a API.

Depois apareceu o relato do deploy de outro projeto da Rautaki no **mesmo servidor** (o Trânsito Agora, só front),
e ele mudou o quadro:

- o servidor **não tem URL Rewrite nem ARR**, e a CET **não vai instalar nada**;
- os runtimes do .NET até o **10** já estão instalados (há apps .NET 10 rodando lá);
- as aplicações ficam numa **subpasta** do site (uma *Application* do IIS), não na raiz do domínio.

O front do Termal não funcionava nesse ambiente por dois motivos:
1. ele chama `/api/...` e carrega `/assets/...` **a partir da raiz**, o que quebra numa subpasta;
2. o `web.config` do front tinha uma seção `<rewrite>`. No Trânsito Agora, essa seção **derrubou o site inteiro com
   erro 500**, porque o IIS recusa o arquivo quando o módulo não existe.

## Opções consideradas
1. **Pedir URL Rewrite + ARR à CET.** É o plano original, mas a CET não instala nada.
2. **Um proxy em ASP.NET clássico (`proxy.ashx`)**, como no Trânsito Agora. Ele existe lá porque o projeto não tem
   backend. O Termal já tem a API, que faz esse papel (chama a WazeApi e o AD com o token guardado no servidor).
3. **Front dentro da API**, com a subpasta **fixa** no build (`base: '/Termal/'`). Funciona, mas o pacote só vale
   para aquele nome de pasta, e a CET teria que dizer o nome antes.
4. **Build autocontido** (o .NET dentro do pacote). Só seria preciso se o servidor não tivesse o .NET 10.
5. **Front dentro da API, com rotas por `#` e caminhos relativos**, como o Trânsito Agora faz com as rotas.

## Decisão e porquê
Opção **5**:
- **A API entrega o front** (`wwwroot`), com o `Program.cs` servindo os arquivos e abrindo o `index.html` para o
  que não for `/api` ou `/health`. Fica **uma Application só** no IIS, sem proxy e sem `<rewrite>`.
- **Rotas com `#`** (`.../#/comparativos`): o servidor sempre recebe o endereço da pasta e não precisa de regra.
- **Caminhos relativos** (`base: './'` no Vite e chamadas `api/...` sem a barra): **o mesmo build roda em
  qualquer subpasta**, e a CET escolhe o nome.
- **Pool "No Managed Code"**, porque a API é ASP.NET Core (o .NET CLR v4.0 do Trânsito Agora é o .NET Framework).
- **Build dependente da estrutura** (pequeno), porque o .NET 10 já está no servidor.

O motivo central: o mesmo ambiente já provou o caminho "nada de módulo, tudo relativo". Copiar a forma de deploy
que já funciona lá dá menos chance de erro do que pedir algo novo à CET.

## Consequências
- **Mudanças no código:** `Program.cs` (arquivos do front e cache: `index.html` sem cache, `assets/` por um ano),
  o roteador e o axios do front, o proxy do Vite e os testes de ponta a ponta que usam caminhos.
- **URLs com `#`**: menos bonitas, mas é o preço de não ter rewrite.
- **O `web.config` do front some.** O cache passa a ser definido no `Program.cs`, porque o módulo da API atende todos
  os pedidos e as regras de arquivos estáticos do IIS deixam de valer.
- **Ainda sem confirmação:**
  - se o IIS tem o módulo do ASP.NET Core (ter os runtimes não prova que o módulo existe);
  - se há o módulo de **pré-carga** (*Application Initialization*). Sem ele, a coleta em segundo plano só começa
    no primeiro acesso depois de cada reinício.
- Detalhes de como o IIS roda o .NET: [[Hospedar ASP.NET Core no IIS]].

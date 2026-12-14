---
tipo: padrao
area: .NET / EF Core
origem: claude
revisado: false
criado: 2026-12-14
---
# Padrões de publicação de .NET com React

Como eu publico, **na maioria dos casos**, um sistema com API .NET e front em React: **um pacote só, com a API
entregando o front**. A IA segue só os itens marcados (`- [x]`), e o repositório do projeto vence esta nota.

**Referência pronta:** [[cetsp-indicadores-termal]], branch `release/v1.0.2` (commit `c503378`):
`deploy/gerar-pacote.ps1`, `deploy/LEIA-ME.txt`, `api/src/Cet.IndicadoresTermal.Api/ArquivosDoFront.cs`,
`Program.cs`, `web/vite.config.ts`, `web/src/main.tsx` e `web/src/lib/axios.ts`.

## Código
- [x] A **API entrega o front** (`wwwroot`), com `UseDefaultFiles` e `UseStaticFiles` no `Program.cs`.
  *Por quê:* uma aplicação só no servidor, sem proxy, sem CORS e sem módulo extra no IIS.
- [x] **Caminhos relativos:** `base: './'` no Vite e `axios.create({ baseURL: import.meta.env.BASE_URL })`.
  *Por quê:* o mesmo build roda na raiz do site ou em qualquer subpasta.
- [x] **Rotas com `#`** (`createHashHistory` no TanStack Router).
  *Por quê:* o servidor sempre recebe o endereço da pasta e não precisa de regra de rewrite.
- [x] **Cache:** `index.html` sem cache; `assets/` por um ano.
  *Por quê:* a versão nova aparece logo, e os arquivos de `assets/` mudam de nome a cada build.

## Pacote
- [x] Um **script** (`deploy/gerar-pacote.ps1`) faz tudo: build do front, publish da API, cópia do `dist` para
  `wwwroot`, scripts SQL, `LEIA-ME` e o `.zip`.
  *Por quê:* toda entrega sai igual, sem passo esquecido.
- [x] `dotnet publish -c Release -r win-x64 --self-contained false`, com `-p:EnvironmentName=<ambiente>`.
  *Por quê:* pacote pequeno, e o `web.config` já sai com o ambiente certo.
- [x] **Migrations viram script SQL** (`dotnet ef migrations script --idempotent`).
  *Por quê:* quem publica roda no SSMS, sem precisar do SDK.
- [x] **Atenção ao `USE` dos scripts SQL:** o nome do banco é escolhido pelo desenvolvedor de cada projeto. Ele
  precisa **ir ativamente na linha do `USE` e trocar** (no script de criação do banco, no das migrations e no
  `gerar-pacote.ps1`), e usar o mesmo nome no `Database=` da connection string.
  *Por quê:* o nome copiado do projeto de referência faria o script rodar no banco errado ou falhar.
- [x] O **`LEIA-ME` do pacote** (instalação e atualização) descreve essa atenção ao `USE`, antes do passo que
  manda executar os scripts.
  *Por quê:* quem publica precisa conferir o nome antes de rodar, não depois do erro.
- [x] **Segredos só no servidor**, no `appsettings.<Ambiente>.json`: vai vazio na instalação e **fica fora** do
  pacote de atualização. O `appsettings.Development.json` nunca vai.
  *Por quê:* atualizar não pode apagar os segredos do servidor.

## No IIS
- [x] *Application* numa subpasta, com pool próprio em **No Managed Code**. Ver [[Hospedar ASP.NET Core no IIS]].
- [x] Sem seção `<rewrite>` no `web.config`.
  *Por quê:* sem o módulo URL Rewrite, ela derruba o site com erro 500.
- [x] Atualizar com `app_offline.htm` e conferir o `/health`.
- [ ] Só com **serviço em segundo plano:** pool sempre ligado (`AlwaysRunning`, sem ociosidade) e pré-carga.
  Ver [[Serviço em segundo plano (BackgroundService)]].

## Quando não usar
- [ ] Front sem API própria, servidor que não é IIS ou Windows, ou cliente que exige front e API separados.

## Origem
[[2026-12-03 Deploy do Termal no IIS da CET sem proxy]]

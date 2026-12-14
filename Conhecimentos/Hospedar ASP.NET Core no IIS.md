---
origem: claude
revisado: false
tipo: conceito
area: .NET / EF Core
projetos: [cetsp-indicadores-termal]
criado: 2026-12-03
---
# Hospedar ASP.NET Core no IIS

## O que é
O IIS é o servidor web do Windows. Ele não roda uma API .NET 10 sozinho: quem liga os dois é o **ASP.NET Core
Module (ANCM)**, um módulo do IIS que vem no **Hosting Bundle** do .NET. O módulo recebe os pedidos e passa para a
API, que roda **dentro** do processo do IIS (*in-process*).

## Por que existe / que problema resolve
Muitos clientes, como a CET, já têm o IIS como servidor padrão. O ANCM permite publicar uma API moderna ali, ao lado
de sistemas antigos em .NET Framework, sem outro servidor.

## Como funciona, peça por peça
- **O build que se envia é o *publish*:** `dotnet publish -c Release -r win-x64 --self-contained false`.
  - **Dependente da estrutura** (`--self-contained false`): pequeno (uns 10 MB), mas exige o .NET instalado no
    servidor.
  - **Autocontido** (`--self-contained true`): leva o .NET junto (uns 90 MB). Serve quando o servidor não tem o
    runtime. O módulo do IIS, porém, continua precisando estar instalado.
  - `-r win-x64` deixa só as bibliotecas do Windows x64. Sem ele, entram as de Linux e Mac, que não servem.
- **O `web.config` da API** diz ao IIS para mandar tudo ao módulo (`AspNetCoreModuleV2`) e qual DLL abrir. Também
  define o ambiente (`ASPNETCORE_ENVIRONMENT`), que escolhe qual `appsettings.<Ambiente>.json` é lido.
- **Pool de aplicativos em "No Managed Code".** A opção ".NET CLR v4.0" é para o .NET Framework antigo, e a API
  não usa o CLR do pool.
- **Application em subpasta:** cada sistema vira uma *Application* dentro de um site (ex.: `.../Termal/`). O IIS
  avisa a API do prefixo da pasta, e as rotas continuam funcionando.
  - **Cuidado:** a Application herda o `web.config` do site pai. `inheritInChildApplications="false"` evita isso.
- **Atualizar com o site no ar:** o IIS **trava as DLLs** da API. Coloque um `app_offline.htm` na pasta (a API
  desliga e mostra a página), copie os arquivos novos e apague o `app_offline.htm`.
- **Serviços em segundo plano** ([[Serviço em segundo plano (BackgroundService)]]) dependem do pool:
  - o pool **dorme** depois de um tempo sem acesso e **recicla** de tempos em tempos. Por isso: *Start Mode* =
    AlwaysRunning, *Idle Time-out* = 0, sem reciclagem periódica;
  - in-process, a API só **acorda no primeiro pedido**. Para subir sozinha, precisa do módulo
    *Application Initialization* (pré-carga). Sem ele, uma tarefa agendada que chama `/health` resolve.

## Como aparece no código
- `api/src/Cet.IndicadoresTermal.Api/Program.cs`: hoje mapeia só os controllers e o `/health`. A decisão
  [[2026-12-03 Deploy do Termal no IIS da CET sem proxy]] adiciona os arquivos do front.
- O `web.config` do pacote de homologação, com `hostingModel="inprocess"` e
  `ASPNETCORE_ENVIRONMENT=Homologacao`. Fica fora do repositório.

## Pontos de atenção
- **`<rewrite>` sem o módulo URL Rewrite derruba o site inteiro com erro 500.** O IIS recusa qualquer seção do
  `web.config` que não reconhece. Aprendido no deploy do Trânsito Agora.
- **Segredo colado à mão pode levar um caractere invisível.** No Trânsito Agora, o token tinha 47 caracteres em vez
  de 46, e a WazeApi respondia 401. O diagnóstico, sem expor o valor: comparar tamanho e caractere a caractere por
  script. Proteção no código: aparar espaços dos segredos ao ler a configuração.
- **Erro ao subir (500.30):** ligar `stdoutLogEnabled` no `web.config` (com a pasta `logs` criada e liberada para o
  pool). O log diz qual configuração falta. Desligar depois.
- **Atualizações não podem sobrescrever** o `appsettings.<Ambiente>.json` do servidor: é ele que tem os segredos.
- Ter os **runtimes** do .NET instalados (`dotnet --list-runtimes`) **não prova** que o módulo do IIS existe. Quem
  prova é a lista de **Módulos** do IIS.

## Com minhas palavras
_(escrito por mim, não pelo Claude)_

## Relacionados
- [[2026-12-03 Deploy do Termal no IIS da CET sem proxy]]
- [[Serviço em segundo plano (BackgroundService)]]
- [[Migrations]]: no deploy da CET, viram scripts SQL rodados à mão

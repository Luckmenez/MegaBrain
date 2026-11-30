---
origem: claude
revisado: false
tipo: decisao
projeto: cet-medicao
data: 2026-11-30
status: aceita
---
# Simular o que o GC ainda não definiu

## Contexto
Ao quebrar as histórias do MDC no Jira, várias dependiam de coisas que o **GC** (sistema externo dos
contratos) ainda não definiu: baixar documentos e modelos, o histórico de titulares e suplentes, os dados
dos contratos. Outras precisavam mandar **e-mail** (avisar a GFI de um pedido de devolução), e o envio real
de e-mail também não existe ainda.

Sem uma decisão, cada tarefa ficaria travada esperando o outro lado, ou alguém chamaria o sistema real nos
testes.

## Opções consideradas
1. Esperar o GC e o e-mail ficarem prontos antes de quebrar essas partes.
2. Criar o que o GC não tem do nosso lado (ex.: gerar o histórico de titulares no nosso banco).
3. Falar com o GC e com o e-mail por um [[Gateway]] e entregar agora com uma **simulação** atrás dele.

## Decisão e porquê
Opção 3. O gateway isola o sistema externo: o resto do código e as tarefas andam já, e trocar a simulação
pela integração real depois não mexe nos casos de uso. Gerar o histórico do nosso lado (opção 2) não daria
certo: só o GC sabe quando um titular troca.

Como ficou nas tarefas:
- **Dados do GC** vêm pelo gateway com simulação. Os testes **nunca** chamam o GC real.
- **GC fora do ar**: a API responde 503 com "Não foi possível consultar o GC. Tente novamente mais tarde."
  (mensagem sugerida, a confirmar com o time).
- **Download de documento**: o front sempre baixa **pela nossa API**, nunca por um link direto do GC.
- **Histórico de titulares e suplentes**: vem do GC. Alternativa anotada: um endpoint nosso para o GC
  avisar quando houver troca.
- **E-mail para a GFI**: interface de envio com um enviador simulado (só registra em log). Se o envio
  falhar, o pedido continua valendo: o e-mail não desfaz a ação. O envio real fica como "complemento
  futuro" em "Outras informações" da tarefa.

## Consequências
- As histórias puderam ser quebradas e entregues sem esperar o GC.
- Fica uma dívida: trocar cada simulação pela integração real quando o GC e o e-mail existirem. Quem pega
  a tarefa precisa ler "Outras informações" para saber disso.
- A mensagem do 503 ainda precisa ser confirmada.
- Ligado à skill `quebrar-historia-jira` (seção "Padrões que se repetem") e ao projeto [[cet-medicao]].

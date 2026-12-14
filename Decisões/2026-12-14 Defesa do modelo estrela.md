---
tipo: defesa
projeto: cetsp-indicadores-termal
data: 2026-12-14
origem: claude
revisado: false
---
# Defesa do modelo estrela

Roteiro para defender a proposta de [[2026-12-13 Preparar o banco do Termal como data warehouse]] numa conversa
com o dev da CET que mandou o estudo das tabelas. Escrito como fala, na primeira pessoa. Conceito por trás:
[[Modelo estrela (data warehouse)]].

---

Obrigado pelo estudo que você mandou. Ajudou muito a entender o que vocês esperam do lado do Termal. Queria te
mostrar como a gente pensou em encaixar isso, e depois ouvir o que te incomoda.

Começo pelo ponto em que a gente já concorda: **a fonte da verdade continua sendo a CET.** O banco do Termal não
vira uma segunda verdade. Ele é o lado de leitura. Se amanhã alguém apagar o `dw` inteiro, a gente recarrega tudo
a partir de vocês. Por isso eu falo "banco do Termal" e não "nosso banco": é uma solução que fica com a CET.

Agora, a parte que muda em relação ao estudo. Do jeito que eu entendi, o caminho seria copiar as tabelas como
estão e, depois, montar o `dw_op` otimizado em cima delas. A gente propõe fazer isso num passo só: o dado já
chega no banco do Termal no formato de data warehouse. Nada de cópia fiel primeiro e otimização depois.

Vou te dar um exemplo concreto, porque fica mais fácil. Hoje a `Fato_WzVelocidadesAtrasos` tem uma linha por via
e por dia, com 48 colunas de horário. Para mostrar a grade de um dia da 23 de Maio, ela é perfeita. Mas imagina a
pergunta: "qual o atraso médio da 23 de Maio no pico da tarde, nas sextas úteis de 2024?". Você precisa:
- escrever `H1700 + H1730 + H1800` na mão;
- calcular o dia da semana;
- ir buscar feriado e suspensão de rodízio em outra tabela.

No modelo que a gente propõe:
- cada horário vira uma linha;
- lentidão, velocidade e atraso ficam juntos, porque são do mesmo momento;
- tudo o que se sabe de um dia (dia útil, feriado, rodízio suspenso) fica numa tabela de datas.

Aí a pergunta vira um `WHERE` comum. E se amanhã pedirem o pico da manhã, muda só o filtro, não a consulta.

Sobre tecnologia, a gente fica no SQL Server, de propósito. É o que vocês já operam e conhecem, e os dados já
estão nele. Para o volume que imagino, com centenas de milhões de linhas na tabela por via, o columnstore do
próprio SQL Server dá conta. Não quero entregar para vocês um motor novo para manter.

Dentro do banco, a gente separa em três áreas:
- **staging**, onde o dado chega cru e é conferido;
- **dw**, com as tabelas organizadas para consulta, que podem ser recarregadas da CET a qualquer hora;
- **app**, com o que só nasce no Termal (configurações, sessões, as datas atípicas cadastradas na tela). Isso
  nunca é apagado numa recarga.

Para trazer os dados, a gente aproveita o que já existe. Hoje o Termal já busca o índice por região na WazeApi a
cada 5 minutos e tem uma fila para os dias antigos. O que entra de novo:
- **Os dados por via.** Por views só de leitura, ou pela API, como vocês preferirem.
- **O histórico desde 2019, por CSV mensal.** Puxar isso pela API seria passar horas chamando o banco de produção
  de vocês, e eu não quero fazer isso.

Toda essa parte que roda sozinha sai de dentro da API e vai para um serviço separado. Assim, uma carga pesada
nunca deixa as telas lentas.

Sobre o GraphQL, vou ser direto. Acho uma boa ideia, mas como substituição, não como acréscimo. Se a gente adotar,
ele vira a única API, e o front é refeito para usar ela. Ter REST e GraphQL ao mesmo tempo para os mesmos dados é
dobrar a manutenção. Eu deixaria isso para quando aparecer outro sistema da CET querendo consumir.

E o argumento que eu acho mais forte: mesmo que o DW não seja aprovado agora, nada disso se perde. A tela de
Corredores e grupos precisa exatamente desse modelo, com vias, visões, grupos e critérios. Então as primeiras
etapas a gente faria de qualquer jeito.

Para seguir, eu preciso de algumas coisas suas:
- o volume das `Fato_Wz*`, em linhas por ano e vias com lentidão num dia típico;
- se dá para ler por views ou se tem que ser pela API;
- se vocês conseguem exportar o histórico em CSV;
- o `.sql` do estudo, que não veio no e-mail;
- se a `wzJams` tem o nível do Waze, porque os critérios usam e as `Fato_Wz*` não trazem;
- se os critérios mudam com o tempo e se vocês guardam o histórico deles.

Faz sentido para você? O que te preocupa nessa proposta?

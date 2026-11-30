# GraphQL com PostgreSQL

O PostgreSQL armazena usuários, perfis e contatos. Cada usuário pode ter vários contatos do tipo `EMAIL` ou `TELEFONE`. A chave estrangeira garante que cada contato pertença a um usuário existente. Ao excluir um usuário, o PostgreSQL também remove seus contatos e perfil.

## Rodar localmente

Crie um banco vazio chamado `graphql` no PostgreSQL e use uma conta com permissão para criar tabelas nele. No PowerShell, substitua `USUARIO` e `SENHA` pelas suas credenciais.

```powershell
npm.cmd install
$env:DATABASE_URL = 'postgresql://USUARIO:SENHA@localhost:5432/graphql'
npm.cmd run db:migrate
npm.cmd start
```

A migration cria as três tabelas e cadastra Paulo e Lucas com seus perfis de exemplo. Cada execução de `db:migrate` aplica apenas as migrations pendentes. Com o servidor rodando, abra `http://localhost:4000/` para executar as operações.

## Contatos

Use [contatos.graphql](src/graphql/examples/contatos.graphql) no editor de operações.

| Operação | Variáveis |
| --- | --- |
| `CriarContato` | `{"input":{"usuarioId":"1","tipo":"EMAIL","valor":"paulo.trabalho@email.com"}}` |
| `ListarContatos` | `{"usuarioId":"1"}` |
| `DeletarContato` | `{"id":"1"}` (use o ID retornado pelo cadastro) |

Cada usuário pode cadastrar um mesmo valor uma vez por tipo. Emails de usuários e de contatos são gravados sem espaços nas pontas e em minúsculas.

## Argumentos dos resolvers

- `parent` é o resultado do resolver pai. Em `Usuario.contatos`, ele contém o usuário cujo ID filtra os contatos.
- `args` contém os argumentos do campo, como `args.input` em `criarContato`.
- `context.db` fornece a instância do Knex que o Apollo disponibiliza à requisição.
- `info.fieldName` identifica o nome do campo no schema. Nos erros de registro inexistente, aparece em `extensions.operacao`. Se a consulta usa um alias, o GraphQL mostra o alias em `path` e o nome do campo continua em `extensions.operacao`.

## O que é Knex.js?

Knex é um construtor de consultas SQL para JavaScript. Por exemplo, `db('contatos').where('usuario_id', 1)` monta uma consulta com um parâmetro para o ID. O driver `pg` envia a consulta ao PostgreSQL, que executa o SQL e armazena os dados. O Knex também executa [migrations](https://knexjs.org/guide/migrations.html), arquivos versionados que criam ou alteram tabelas, índices e restrições. [Documentação do Knex](https://knexjs.org/guide/)

# GraphQL com PostgreSQL

O servidor e as migrations são implementados em TypeScript. `npm run build` compila o projeto para `dist/`; `npm start` e `npm run db:migrate` compilam automaticamente antes de executar.

A aplicação web React usa Apollo Client para login, CRUD de tasks e subscriptions em tempo real. Com o servidor GraphQL iniciado, rode `npm run client:dev` e abra `http://localhost:5173/`. Os endereços padrão da API são `http://localhost:4000/` (HTTP) e `ws://localhost:4000/graphql` (WebSocket); podem ser alterados com `VITE_GRAPHQL_HTTP_URL` e `VITE_GRAPHQL_WS_URL`.

O PostgreSQL armazena usuários, perfis, contatos e tasks. Cada usuário pode ter vários contatos do tipo `EMAIL` ou `TELEFONE`. A chave estrangeira garante que cada contato pertença a um usuário existente. Ao excluir um usuário, o PostgreSQL também remove seus contatos e perfil.

## Rodar localmente

Crie um banco vazio chamado `graphql` no PostgreSQL e use uma conta com permissão para criar tabelas nele. No PowerShell, substitua `USUARIO` e `SENHA` pelas suas credenciais.

```powershell
npm.cmd install
$env:DATABASE_URL = 'postgresql://USUARIO:SENHA@localhost:5432/graphql'
$env:JWT_SECRET = 'COLE_AQUI_UM_SEGREDO_ALEATORIO_COM_PELO_MENOS_32_CARACTERES'
npm.cmd run db:migrate
npm.cmd start
```

Gere um segredo com `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` e use o resultado como `JWT_SECRET`. O servidor exige esse segredo para iniciar. As migrations criam as tabelas e cadastram os usuários e perfis iniciais; cada execução de `db:migrate` aplica apenas as migrations pendentes. Com o servidor rodando, abra `http://localhost:4000/` para executar as operações.

## Subscriptions em tempo real

Conecte um cliente GraphQL WebSocket compatível com `graphql-transport-ws` em `ws://localhost:4000/graphql`. Envie o JWT em `connectionParams`:

```js
createClient({
  url: 'ws://localhost:4000/graphql',
  connectionParams: { Authorization: `Bearer ${token}` }
});
```

Use [task-events.graphql](src/graphql/examples/task-events.graphql) para receber eventos `CREATED`, `UPDATED` e `DELETED` depois que as mutations de tasks forem persistidas. A subscription exige autenticação; usuários autenticados recebem o feed compartilhado de tasks. Os eventos usam PubSub em memória e chegam a clientes conectados à mesma instância do servidor; para várias réplicas, será necessário um broker compartilhado.

## Autenticação JWT

Crie uma conta com `criarUsuario`, informando `senha` com pelo menos 8 caracteres. A senha é armazenada como hash. Em seguida, use [login.graphql](src/graphql/examples/login.graphql) com os valores de [login.variables.json](src/graphql/examples/login.variables.json) para obter um token com validade de uma hora. Envie-o nas operações de tasks pelo cabeçalho HTTP:

```json
{ "Authorization": "Bearer SEU_TOKEN" }
```

As operações `task`, `tasks`, `createTask`, `updateTask` e `deleteTask` exigem autenticação. O login e o cadastro continuam públicos. Todas as contas autenticadas compartilham a lista de tasks; elas ainda não pertencem a um usuário específico. Usuários que já existiam antes da migration de senha não têm hash e precisam passar por uma redefinição de senha segura antes de fazer login; o projeto ainda não implementa esse fluxo.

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
- `context.dataSources` fornece os acessos ao banco; `context.user` contém a identidade extraída do JWT verificado.
- `info.fieldName` identifica o nome do campo no schema. Nos erros de registro inexistente, aparece em `extensions.operacao`. Se a consulta usa um alias, o GraphQL mostra o alias em `path` e o nome do campo continua em `extensions.operacao`.

## O que é Knex.js?

Knex é um construtor de consultas SQL para JavaScript. Por exemplo, `db('contatos').where('usuario_id', 1)` monta uma consulta com um parâmetro para o ID. O driver `pg` envia a consulta ao PostgreSQL, que executa o SQL e armazena os dados. O Knex também executa [migrations](https://knexjs.org/guide/migrations.html), arquivos versionados que criam ou alteram tabelas, índices e restrições. [Documentação do Knex](https://knexjs.org/guide/)

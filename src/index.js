const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone");

const { typeDefs, resolvers } = require('./graphql/modules');
const conectarBanco = require('./db/conexao');
const criarDataSources = require('./datasources');
const { assertJwtSecret, criarContextoAutenticacao } = require('./auth/jwt');

async function startServer() {
    assertJwtSecret();
    const db = conectarBanco();
    try {
        await db.raw('select 1');
        const server = new ApolloServer({
            typeDefs,
            resolvers,
            plugins: [{ serverWillStart: async () => ({ serverWillStop: () => db.destroy() }) }]
        });
        const { url } = await startStandaloneServer(server, {
            listen: { port: 4000 },
            context: async ({ req }) => ({
                ...criarContextoAutenticacao(req.headers.authorization),
                dataSources: criarDataSources(db)
            })
        });

        console.log(`Servidor pronto em ${url}`);
    } catch (erro) {
        await db.destroy();
        throw erro;
    }
}

startServer().catch((error) => {
    console.error("Falha ao iniciar o servidor:", error);
    process.exitCode = 1;
});

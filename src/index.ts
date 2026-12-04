import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

import { typeDefs, resolvers } from './graphql/modules';
import conectarBanco from './db/conexao';
import criarDataSources from './datasources';
import { assertJwtSecret, criarContextoAutenticacao } from './auth/jwt';
import type { AppContext } from './types';

async function startServer() {
    assertJwtSecret();
    const db = conectarBanco();
    try {
        await db.raw('select 1');
        const server = new ApolloServer<AppContext>({
            typeDefs,
            resolvers,
            plugins: [{ serverWillStart: async () => ({ serverWillStop: () => db.destroy() }) }]
        });
        const { url } = await startStandaloneServer(server, {
            listen: { port: 4000 },
            context: async ({ req }): Promise<AppContext> => ({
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

startServer().catch((error: unknown) => {
    console.error("Falha ao iniciar o servidor:", error);
    process.exitCode = 1;
});

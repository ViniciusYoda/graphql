import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { expressMiddleware } from '@as-integrations/express4';
import { makeExecutableSchema } from '@graphql-tools/schema';
import cors from 'cors';
import express from 'express';
import { createServer } from 'node:http';
import { useServer } from 'graphql-ws/use/ws';
import type { Disposable } from 'graphql-ws';
import { WebSocketServer } from 'ws';

import { resolvers, typeDefs } from './graphql/modules';
import conectarBanco from './db/conexao';
import criarDataSources from './datasources';
import { assertJwtSecret, criarContextoAutenticacao } from './auth/jwt';
import type { AppContext } from './types';

function getConnectionAuthorization(connectionParams: unknown): string | undefined {
    if (typeof connectionParams !== 'object' || connectionParams === null) return undefined;
    const params = connectionParams as Record<string, unknown>;
    const authorization = params.authorization ?? params.Authorization;
    return typeof authorization === 'string' ? authorization : undefined;
}

async function startServer() {
    assertJwtSecret();
    const db = conectarBanco();
    const app = express();
    const httpServer = createServer(app);
    const wsServer = new WebSocketServer({ server: httpServer, path: '/graphql' });
    const schema = makeExecutableSchema({ typeDefs, resolvers });
    let webSocketCleanup: Disposable | undefined;
    let apolloServer: ApolloServer<AppContext> | undefined;
    let apolloStarted = false;

    try {
        await db.raw('select 1');
        webSocketCleanup = useServer({
            schema,
            context: async ctx => ({
                ...criarContextoAutenticacao(getConnectionAuthorization(ctx.connectionParams)),
                dataSources: criarDataSources(db)
            })
        }, wsServer);

        apolloServer = new ApolloServer<AppContext>({
            schema,
            plugins: [
                ApolloServerPluginDrainHttpServer({ httpServer }),
                {
                    async serverWillStart() {
                        return {
                            async drainServer() {
                                await webSocketCleanup?.dispose();
                                await db.destroy();
                            }
                        };
                    }
                }
            ]
        });

        await apolloServer.start();
        apolloStarted = true;
        app.use(
            '/',
            cors(),
            express.json(),
            expressMiddleware(apolloServer, {
                context: async ({ req }): Promise<AppContext> => ({
                    ...criarContextoAutenticacao(req.headers.authorization),
                    dataSources: criarDataSources(db)
                })
            })
        );

        const port = Number(process.env.PORT ?? 4000);
        await new Promise<void>((resolve, reject) => {
            httpServer.once('error', reject);
            httpServer.listen(port, () => {
                httpServer.off('error', reject);
                resolve();
            });
        });

        console.log(`Servidor GraphQL pronto em http://localhost:${port}/`);
        console.log(`Subscriptions WebSocket disponíveis em ws://localhost:${port}/graphql`);
    } catch (erro) {
        if (apolloStarted && apolloServer) {
            await apolloServer.stop();
        } else {
            await webSocketCleanup?.dispose();
            await db.destroy();
        }
        throw erro;
    }
}

startServer().catch((error: unknown) => {
    console.error("Falha ao iniciar o servidor:", error);
    process.exitCode = 1;
});

import { ApolloClient, HttpLink, InMemoryCache, split } from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { getMainDefinition } from '@apollo/client/utilities';
import { createClient } from 'graphql-ws';

const httpLink = new HttpLink({
    uri: import.meta.env.VITE_GRAPHQL_HTTP_URL ?? 'http://localhost:4000/'
});

const authLink = new SetContextLink(previousContext => {
    const token = sessionStorage.getItem('accessToken');
    return {
        headers: {
            ...previousContext.headers,
            ...(token ? { authorization: `Bearer ${token}` } : {})
        }
    };
});

const wsLink = new GraphQLWsLink(createClient({
    url: import.meta.env.VITE_GRAPHQL_WS_URL ?? 'ws://localhost:4000/graphql',
    connectionParams: () => {
        const token = sessionStorage.getItem('accessToken');
        return token ? { Authorization: `Bearer ${token}` } : {};
    }
}));

const link = split(
    ({ query }) => {
        const definition = getMainDefinition(query);
        return definition.kind === 'OperationDefinition' && definition.operation === 'subscription';
    },
    wsLink,
    authLink.concat(httpLink)
);

export const apolloClient = new ApolloClient({
    link,
    cache: new InMemoryCache()
});

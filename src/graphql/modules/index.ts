import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import usuario from './Usuario/resolvers';
import contato from './Contato/resolvers';
import task from './Task/resolvers';
import auth from './Auth/resolvers';

const typeDefs = ['Usuario', 'Perfil', 'Contato', 'Task', 'Auth'].map(modulo =>
    readFileSync(join(__dirname, modulo, 'schema.gql'), 'utf8')
);

export const resolvers = {
    Usuario: { ...usuario.Usuario, ...contato.Usuario },
    Contato: contato.Contato,
    Query: { ...usuario.Query, ...task.Query },
    Mutation: { ...usuario.Mutation, ...contato.Mutation, ...task.Mutation, ...auth.Mutation },
    Subscription: { ...task.Subscription }
};

export { typeDefs };

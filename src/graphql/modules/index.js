const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const usuario = require('./Usuario/resolvers');
const contato = require('./Contato/resolvers');
const task = require('./Task/resolvers');
const auth = require('./Auth/resolvers');

const typeDefs = ['Usuario', 'Perfil', 'Contato', 'Task', 'Auth'].map(modulo =>
    readFileSync(join(__dirname, modulo, 'schema.gql'), 'utf8')
);

const resolvers = {
    Usuario: { ...usuario.Usuario, ...contato.Usuario },
    Contato: contato.Contato,
    Query: { ...usuario.Query, ...task.Query },
    Mutation: { ...usuario.Mutation, ...contato.Mutation, ...task.Mutation, ...auth.Mutation }
};

module.exports = { typeDefs, resolvers };

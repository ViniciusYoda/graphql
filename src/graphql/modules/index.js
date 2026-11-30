const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const usuario = require('./Usuario/resolvers');
const contato = require('./Contato/resolvers');

const typeDefs = ['Usuario', 'Perfil', 'Contato'].map(modulo =>
    readFileSync(join(__dirname, modulo, 'schema.gql'), 'utf8')
);

const resolvers = {
    ...usuario,
    Contato: contato.Contato,
    Usuario: { ...usuario.Usuario, ...contato.Usuario },
    Mutation: { ...usuario.Mutation, ...contato.Mutation }
};

module.exports = { typeDefs, resolvers };

const AuthenticationError = require('../../../errors/AuthenticationError');
const { criarToken } = require('../../../auth/jwt');
const { verifyPassword } = require('../../../auth/passwords');

module.exports = {
    Mutation: {
        async login(_parent, { input }, context) {
            const email = input.email.trim().toLowerCase();
            const usuario = await context.dataSources.usuarios.findByEmail(email);
            const senhaValida = await verifyPassword(input.senha, usuario?.password_hash);

            if (!usuario || !senhaValida || usuario.status !== 'ATIVO') {
                throw new AuthenticationError('Email ou senha inválidos.');
            }

            return {
                token: criarToken(usuario),
                usuario
            };
        }
    }
};

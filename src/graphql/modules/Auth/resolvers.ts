import type { GraphQLResolveInfo } from 'graphql';
import AuthenticationError from '../../../errors/AuthenticationError';
import { criarToken } from '../../../auth/jwt';
import { verifyPassword } from '../../../auth/passwords';
import type { AppContext, User } from '../../../types';

interface LoginArgs {
    input: { email: string; senha: string };
}

export default {
    Mutation: {
        async login(
            _parent: unknown,
            { input }: LoginArgs,
            context: AppContext,
            _info: GraphQLResolveInfo
        ): Promise<{ token: string; usuario: User }> {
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

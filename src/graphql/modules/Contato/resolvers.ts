import type { GraphQLResolveInfo } from 'graphql';
import ValidationError from '../../../errors/ValidationError';
import NotFoundError from '../../../errors/NotFoundError';
import ConflictError from '../../../errors/ConflictError';
import idInteiro from '../../../db/ids';
import type { AppContext, Contact, ContactType, User } from '../../../types';

interface DatabaseConstraintError extends Error {
    code: string;
    constraint?: string;
}

function isDatabaseConstraintError(error: unknown): error is DatabaseConstraintError {
    return error instanceof Error
        && 'code' in error
        && typeof error.code === 'string';
}

interface CreateContactArgs {
    input: { usuarioId: string; tipo: ContactType; valor: string };
}

function usuarioNaoEncontrado(info: GraphQLResolveInfo): NotFoundError {
    return new NotFoundError('Usuário não encontrado.', {
        code: 'USUARIO_NAO_ENCONTRADO', campo: 'usuarioId', operacao: info.fieldName
    });
}

export default {
    Contato: {
        usuarioId: (contato: Contact): number => contato.usuario_id
    },
    Usuario: {
        contatos(usuario: User, _args: Record<string, never>, context: AppContext): Promise<Contact[]> {
            return context.dataSources.contatos.findByUsuarioId(usuario.id);
        }
    },
    Mutation: {
        async criarContato(
            _parent: unknown,
            args: CreateContactArgs,
            context: AppContext,
            info: GraphQLResolveInfo
        ): Promise<Contact> {
            const { input } = args;
            const usuarioId = idInteiro(input.usuarioId);
            if (usuarioId === null) throw usuarioNaoEncontrado(info);

            const { tipo } = input;
            const valor = tipo === 'EMAIL' ? input.valor.trim().toLowerCase() : input.valor.trim();
            if (!valor || (tipo === 'EMAIL' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor))) {
                throw new ValidationError('Informe um valor válido para o contato.', {
                    code: 'CONTATO_INVALIDO', campo: 'valor'
                });
            }

            try {
                return await context.dataSources.contatos.create({ usuario_id: usuarioId, tipo, valor });
            } catch (erro) {
                if (isDatabaseConstraintError(erro) && erro.code === '23503') throw usuarioNaoEncontrado(info);
                if (isDatabaseConstraintError(erro)
                    && erro.code === '23505'
                    && erro.constraint === 'contatos_usuario_tipo_valor_unico') {
                    throw new ConflictError('Este contato já está cadastrado para o usuário.', {
                        code: 'CONTATO_DUPLICADO', campo: 'valor'
                    });
                }
                throw erro;
            }
        },
        async deletarContato(
            _parent: unknown,
            args: { id: string },
            context: AppContext,
            info: GraphQLResolveInfo
        ): Promise<Contact> {
            const contato = await context.dataSources.contatos.delete(idInteiro(args.id));
            if (!contato) {
                throw new NotFoundError('Contato não encontrado.', {
                    code: 'CONTATO_NAO_ENCONTRADO', campo: 'id', operacao: info.fieldName
                });
            }
            return contato;
        }
    }
};

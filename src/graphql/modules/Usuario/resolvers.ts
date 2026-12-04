import type { GraphQLResolveInfo } from 'graphql';
import ValidationError from '../../../errors/ValidationError';
import NotFoundError from '../../../errors/NotFoundError';
import ConflictError from '../../../errors/ConflictError';
import idInteiro from '../../../db/ids';
import { hashPassword } from '../../../auth/passwords';
import type { AppContext, User, UserStatus } from '../../../types';

interface DatabaseConstraintError extends Error {
    code: string;
    constraint: string;
}

function isDatabaseConstraintError(error: unknown): error is DatabaseConstraintError {
    return error instanceof Error
        && 'code' in error
        && 'constraint' in error
        && typeof error.code === 'string'
        && typeof error.constraint === 'string';
}

interface CreateUserArgs {
    input: {
        nome: string;
        email: string;
        senha: string;
        telefone?: string | null;
        status?: UserStatus | null;
    };
}

interface UpdateUserArgs {
    id: string;
    input: {
        nome?: string | null;
        email?: string | null;
        telefone?: string | null;
        status?: UserStatus | null;
    };
}

function validarNome(nome: string | null | undefined): asserts nome is string {
    if (!nome?.trim()) {
        throw new ValidationError('Informe o nome do usuário.', {
            code: 'NOME_OBRIGATORIO', campo: 'nome'
        });
    }
}

function validarEmail(email: string | null | undefined): string {
    const emailNormalizado = email?.trim().toLowerCase();
    if (!emailNormalizado || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
        throw new ValidationError('Informe um email válido.', {
            code: 'EMAIL_INVALIDO', campo: 'email'
        });
    }

    return emailNormalizado;
}

function exigirUsuario(usuario: User | undefined | null, info: GraphQLResolveInfo): User {
    if (!usuario) {
        throw new NotFoundError('Usuário não encontrado.', {
            code: 'USUARIO_NAO_ENCONTRADO', campo: 'id', operacao: info.fieldName
        });
    }
    return usuario;
}

async function salvarUsuario<T>(operacao: Promise<T>): Promise<T> {
    try {
        return await operacao;
    } catch (erro) {
        if (isDatabaseConstraintError(erro)
            && erro.code === '23505'
            && erro.constraint === 'usuarios_email_unico') {
            throw new ConflictError('Já existe um usuário com este email.', {
                code: 'EMAIL_DUPLICADO', campo: 'email'
            });
        }
        throw erro;
    }
}

export default {
    Usuario: {
        telefone(usuario: User): string | null {
            return usuario.telefone_fixo;
        },
        perfil(usuario: User, _args: Record<string, never>, context: AppContext) {
            return context.dataSources.perfis.findByUsuarioId(usuario.id);
        }
    },
    Query: {
        async usuario(
            _parent: unknown,
            args: { id?: string | null },
            context: AppContext,
            info: GraphQLResolveInfo
        ): Promise<User> {
            const { id } = args;
            const usuario = id
                ? context.dataSources.usuarios.findById(idInteiro(id))
                : context.dataSources.usuarios.findFirst();
            return exigirUsuario(await usuario, info);
        },
        usuarios(
            _parent: unknown,
            args: { status: UserStatus },
            context: AppContext
        ): Promise<User[]> {
            return context.dataSources.usuarios.findByStatus(args.status);
        }
    },
    Mutation: {
        async criarUsuario(
            _parent: unknown,
            args: CreateUserArgs,
            context: AppContext
        ): Promise<User> {
            const { nome, email, senha, telefone = null } = args.input;
            validarNome(nome);
            const emailNormalizado = validarEmail(email);
            if (senha.length < 8) {
                throw new ValidationError('A senha deve ter pelo menos 8 caracteres.', {
                    code: 'SENHA_INVALIDA', campo: 'senha'
                });
            }
            const password_hash = await hashPassword(senha);
            return salvarUsuario(context.dataSources.usuarios.create({
                nome, email: emailNormalizado, password_hash, telefone_fixo: telefone,
                status: args.input.status ?? 'ATIVO'
            }));
        },
        atualizarUsuario(
            _parent: unknown,
            args: UpdateUserArgs,
            context: AppContext,
            info: GraphQLResolveInfo
        ): Promise<User> {
            const { id, input } = args;
            return salvarUsuario(context.dataSources.usuarios.update(idInteiro(id), usuario => {
                const nome = input.nome === undefined ? usuario.nome : input.nome;
                const email = input.email === undefined ? usuario.email : input.email;
                const telefone = input.telefone === undefined ? usuario.telefone_fixo : input.telefone;
                const status = input.status === undefined ? usuario.status : input.status;

                validarNome(nome);
                const emailNormalizado = validarEmail(email);
                if (status === null) {
                    throw new ValidationError('Informe o status do usuário.', {
                        code: 'STATUS_OBRIGATORIO', campo: 'status'
                    });
                }

                return { nome, email: emailNormalizado, telefone_fixo: telefone, status };
            })).then(usuario => exigirUsuario(usuario, info));
        },
        async deletarUsuario(
            _parent: unknown,
            args: { input: { id: string } },
            context: AppContext,
            info: GraphQLResolveInfo
        ): Promise<User> {
            const usuario = await context.dataSources.usuarios.delete(idInteiro(args.input.id));
            return exigirUsuario(usuario, info);
        }
    }
};

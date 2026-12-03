const ValidationError = require('../../../errors/ValidationError');
const NotFoundError = require('../../../errors/NotFoundError');
const ConflictError = require('../../../errors/ConflictError');
const idInteiro = require('../../../db/ids');
const { hashPassword } = require('../../../auth/passwords');

function validarUsuario(nome, email) {
    const emailNormalizado = email?.trim().toLowerCase();

    if (!nome?.trim()) {
        throw new ValidationError('Informe o nome do usuário.', {
            code: 'NOME_OBRIGATORIO', campo: 'nome'
        });
    }

    if (!emailNormalizado || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
        throw new ValidationError('Informe um email válido.', {
            code: 'EMAIL_INVALIDO', campo: 'email'
        });
    }

    return emailNormalizado;
}

function exigirUsuario(usuario, info) {
    if (!usuario) {
        throw new NotFoundError('Usuário não encontrado.', {
            code: 'USUARIO_NAO_ENCONTRADO', campo: 'id', operacao: info.fieldName
        });
    }
    return usuario;
}

async function salvarUsuario(operacao) {
    try {
        return await operacao;
    } catch (erro) {
        if (erro.code === '23505' && erro.constraint === 'usuarios_email_unico') {
            throw new ConflictError('Já existe um usuário com este email.', {
                code: 'EMAIL_DUPLICADO', campo: 'email'
            });
        }
        throw erro;
    }
}

module.exports = {
    Usuario: {
        telefone(usuario) {
            return usuario.telefone_fixo;
        },
        perfil(usuario, _args, context) {
            return context.dataSources.perfis.findByUsuarioId(usuario.id);
        }
    },
    Query: {
        async usuario(_parent, args, context, info) {
            const { id } = args;
            const usuario = id
                ? context.dataSources.usuarios.findById(idInteiro(id))
                : context.dataSources.usuarios.findFirst();
            return exigirUsuario(await usuario, info);
        },
        usuarios(_parent, args, context) {
            return context.dataSources.usuarios.findByStatus(args.status);
        }
    },
    Mutation: {
        async criarUsuario(_parent, args, context) {
            const { nome, email, senha, telefone = null, status } = args.input;
            const emailNormalizado = validarUsuario(nome, email);
            if (senha.length < 8) {
                throw new ValidationError('A senha deve ter pelo menos 8 caracteres.', {
                    code: 'SENHA_INVALIDA', campo: 'senha'
                });
            }
            const password_hash = await hashPassword(senha);
            return salvarUsuario(context.dataSources.usuarios.create({
                nome, email: emailNormalizado, password_hash, telefone_fixo: telefone, status
            }));
        },
        atualizarUsuario(_parent, args, context, info) {
            const { id, input } = args;
            return salvarUsuario(context.dataSources.usuarios.update(idInteiro(id), usuario => {
                const {
                    nome = usuario.nome,
                    email = usuario.email,
                    telefone = usuario.telefone_fixo,
                    status = usuario.status
                } = input;

                const emailNormalizado = validarUsuario(nome, email);
                if (status === null) {
                    throw new ValidationError('Informe o status do usuário.', {
                        code: 'STATUS_OBRIGATORIO', campo: 'status'
                    });
                }

                return { nome, email: emailNormalizado, telefone_fixo: telefone, status };
            })).then(usuario => exigirUsuario(usuario, info));
        },
        async deletarUsuario(_parent, args, context, info) {
            const usuario = await context.dataSources.usuarios.delete(idInteiro(args.input.id));
            return exigirUsuario(usuario, info);
        }
    }
};

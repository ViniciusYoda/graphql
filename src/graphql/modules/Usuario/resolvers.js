const { GraphQLError } = require('graphql');
const idInteiro = require('../../../db/ids');

function validarUsuario(nome, email) {
    const emailNormalizado = email?.trim().toLowerCase();

    if (!nome?.trim()) {
        throw new GraphQLError('Informe o nome do usuário.', {
            extensions: { code: 'NOME_OBRIGATORIO', campo: 'nome' }
        });
    }

    if (!emailNormalizado || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
        throw new GraphQLError('Informe um email válido.', {
            extensions: { code: 'EMAIL_INVALIDO', campo: 'email' }
        });
    }

    return emailNormalizado;
}

function exigirUsuario(usuario, info) {
    if (!usuario) {
        throw new GraphQLError('Usuário não encontrado.', {
            extensions: { code: 'USUARIO_NAO_ENCONTRADO', campo: 'id', operacao: info.fieldName }
        });
    }
    return usuario;
}

async function salvarUsuario(operacao) {
    try {
        const [usuario] = await operacao.returning('*');
        return usuario;
    } catch (erro) {
        if (erro.code === '23505' && erro.constraint === 'usuarios_email_unico') {
            throw new GraphQLError('Já existe um usuário com este email.', {
                extensions: { code: 'EMAIL_DUPLICADO', campo: 'email' }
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
            return context.db('perfis').where('usuario_id', usuario.id).first();
        }
    },
    Query: {
        usuario(_parent, args, context) {
            const { id } = args;
            const consulta = context.db('usuarios');
            return id ? consulta.where('id', idInteiro(id)).first() : consulta.orderBy('id').first();
        },
        usuarios(_parent, args, context) {
            return context.db('usuarios').where({ status: args.status }).orderBy('id');
        }
    },
    Mutation: {
        criarUsuario(_parent, args, context) {
            const { nome, email, telefone = null, status } = args.input;
            const emailNormalizado = validarUsuario(nome, email);
            return salvarUsuario(context.db('usuarios').insert({
                nome, email: emailNormalizado, telefone_fixo: telefone, status
            }));
        },
        atualizarUsuario(_parent, args, context, info) {
            const { id, input } = args;
            return context.db.transaction(async trx => {
                const filtro = { id: idInteiro(id) };
                const usuario = exigirUsuario(await trx('usuarios').where(filtro).forUpdate().first(), info);
                const {
                    nome = usuario.nome,
                    email = usuario.email,
                    telefone = usuario.telefone_fixo,
                    status = usuario.status
                } = input;

                const emailNormalizado = validarUsuario(nome, email);
                if (status === null) {
                    throw new GraphQLError('Informe o status do usuário.', {
                        extensions: { code: 'STATUS_OBRIGATORIO', campo: 'status' }
                    });
                }

                return salvarUsuario(trx('usuarios').where(filtro)
                    .update({ nome, email: emailNormalizado, telefone_fixo: telefone, status }));
            });
        },
        async deletarUsuario(_parent, args, context, info) {
            const [usuario] = await context.db('usuarios').where('id', idInteiro(args.input.id)).del().returning('*');
            return exigirUsuario(usuario, info);
        }
    }
};

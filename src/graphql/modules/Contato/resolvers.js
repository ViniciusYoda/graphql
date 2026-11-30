const { GraphQLError } = require('graphql');
const idInteiro = require('../../../db/ids');

function usuarioNaoEncontrado(info) {
    return new GraphQLError('Usuário não encontrado.', {
        extensions: { code: 'USUARIO_NAO_ENCONTRADO', campo: 'usuarioId', operacao: info.fieldName }
    });
}

module.exports = {
    Contato: {
        usuarioId: contato => contato.usuario_id
    },
    Usuario: {
        contatos(usuario, _args, context) {
            return context.db('contatos').where('usuario_id', usuario.id).orderBy('id');
        }
    },
    Mutation: {
        async criarContato(_parent, args, context, info) {
            const { input } = args;
            const usuarioId = idInteiro(input.usuarioId);
            if (usuarioId === null) throw usuarioNaoEncontrado(info);

            const { tipo } = input;
            const valor = tipo === 'EMAIL' ? input.valor.trim().toLowerCase() : input.valor.trim();
            if (!valor || (tipo === 'EMAIL' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor))) {
                throw new GraphQLError('Informe um valor válido para o contato.', {
                    extensions: { code: 'CONTATO_INVALIDO', campo: 'valor' }
                });
            }

            try {
                const [contato] = await context.db('contatos').insert({ usuario_id: usuarioId, tipo, valor }).returning('*');
                return contato;
            } catch (erro) {
                if (erro.code === '23503') throw usuarioNaoEncontrado(info);
                if (erro.code === '23505' && erro.constraint === 'contatos_usuario_tipo_valor_unico') {
                    throw new GraphQLError('Este contato já está cadastrado para o usuário.', {
                        extensions: { code: 'CONTATO_DUPLICADO', campo: 'valor' }
                    });
                }
                throw erro;
            }
        },
        async deletarContato(_parent, args, context, info) {
            const [contato] = await context.db('contatos').where('id', idInteiro(args.id)).del().returning('*');
            if (!contato) {
                throw new GraphQLError('Contato não encontrado.', {
                    extensions: { code: 'CONTATO_NAO_ENCONTRADO', campo: 'id', operacao: info.fieldName }
                });
            }
            return contato;
        }
    }
};

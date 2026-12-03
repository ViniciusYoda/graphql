const ValidationError = require('../../../errors/ValidationError');
const NotFoundError = require('../../../errors/NotFoundError');
const ConflictError = require('../../../errors/ConflictError');
const idInteiro = require('../../../db/ids');

function usuarioNaoEncontrado(info) {
    return new NotFoundError('Usuário não encontrado.', {
        code: 'USUARIO_NAO_ENCONTRADO', campo: 'usuarioId', operacao: info.fieldName
    });
}

module.exports = {
    Contato: {
        usuarioId: contato => contato.usuario_id
    },
    Usuario: {
        contatos(usuario, _args, context) {
            return context.dataSources.contatos.findByUsuarioId(usuario.id);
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
                throw new ValidationError('Informe um valor válido para o contato.', {
                    code: 'CONTATO_INVALIDO', campo: 'valor'
                });
            }

            try {
                return await context.dataSources.contatos.create({ usuario_id: usuarioId, tipo, valor });
            } catch (erro) {
                if (erro.code === '23503') throw usuarioNaoEncontrado(info);
                if (erro.code === '23505' && erro.constraint === 'contatos_usuario_tipo_valor_unico') {
                    throw new ConflictError('Este contato já está cadastrado para o usuário.', {
                        code: 'CONTATO_DUPLICADO', campo: 'valor'
                    });
                }
                throw erro;
            }
        },
        async deletarContato(_parent, args, context, info) {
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

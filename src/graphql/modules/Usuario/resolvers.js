const { GraphQLError } = require('graphql');
const usuarios = require('../../../db');
const perfis = require('../../../db/perfis');

let proximoId = Math.max(0, ...usuarios.map(usuario => usuario.id)) + 1;

function validarUsuario(nome, email, idAtual) {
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

    const emailEmUso = usuarios.some(usuario =>
        usuario.id !== idAtual && usuario.email.trim().toLowerCase() === emailNormalizado
    );

    if (emailEmUso) {
        throw new GraphQLError('Já existe um usuário com este email.', {
            extensions: { code: 'EMAIL_DUPLICADO', campo: 'email' }
        });
    }
}

function localizarUsuarioParaMutacao(id) {
    const indice = usuarios.findIndex(usuario => usuario.id === Number(id));

    if (indice === -1) {
        throw new GraphQLError('Usuário não encontrado.', {
            extensions: { code: 'USUARIO_NAO_ENCONTRADO', campo: 'id' }
        });
    }

    return indice;
}

module.exports = {
    Usuario: {
        telefone(obj) {
            return obj.telefone_fixo
        },
        perfil(usuario) {
            return perfis.find(perfil => perfil.usuarioId === usuario.id) ?? null;
        }
    },
    Query: {
        usuario(_obj, { id }) {
            if (!id) {
                return usuarios[0];
            }

            return usuarios.find(usuario => usuario.id === Number(id)) ?? null;
        },
        usuarios(_obj, { status }) {
            return usuarios.filter(usuario => usuario.status === status);
        },
    },
    Mutation: {
        criarUsuario(_obj, { input }) {
            const { nome, email, telefone, status } = input;
            validarUsuario(nome, email);

            const usuario = {
                id: proximoId++,
                nome,
                email,
                telefone_fixo: telefone,
                status
            };

            usuarios.push(usuario);
            return usuario;
        },
        atualizarUsuario(_obj, { id, input }) {
            const usuario = usuarios[localizarUsuarioParaMutacao(id)];

            const {
                nome = usuario.nome,
                email = usuario.email,
                telefone = usuario.telefone_fixo,
                status = usuario.status
            } = input;

            validarUsuario(nome, email, usuario.id);
            if (status === null) {
                throw new GraphQLError('Informe o status do usuário.', {
                    extensions: { code: 'STATUS_OBRIGATORIO', campo: 'status' }
                });
            }

            Object.assign(usuario, { nome, email, telefone_fixo: telefone, status });
            return usuario;
        },
        deletarUsuario(_obj, { input }) {
            const indice = localizarUsuarioParaMutacao(input.id);
            const [usuario] = usuarios.splice(indice, 1);
            return usuario;
        }
    }
};

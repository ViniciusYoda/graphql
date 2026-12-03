const jwt = require('jsonwebtoken');
const AuthenticationError = require('../errors/AuthenticationError');

function getSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret || Buffer.byteLength(secret) < 32) {
        throw new Error('Defina JWT_SECRET com pelo menos 32 caracteres.');
    }
    return secret;
}

function assertJwtSecret() {
    getSecret();
}

function criarToken(usuario) {
    return jwt.sign(
        { email: usuario.email },
        getSecret(),
        { algorithm: 'HS256', subject: String(usuario.id), expiresIn: '1h' }
    );
}

function autenticarBearer(authorization) {
    const match = /^Bearer\s+(\S+)$/i.exec(authorization || '');
    if (!match) {
        throw new AuthenticationError('Informe um token Bearer válido.');
    }

    let payload;
    try {
        payload = jwt.verify(match[1], getSecret(), { algorithms: ['HS256'] });
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            throw new AuthenticationError('Token inválido ou expirado.');
        }
        throw error;
    }

    const id = Number(payload.sub);
    if (!Number.isSafeInteger(id) || id < 1 || typeof payload.email !== 'string') {
        throw new AuthenticationError('Token inválido ou expirado.');
    }

    return { id, email: payload.email };
}

function criarContextoAutenticacao(authorization) {
    if (!authorization) return { user: null, authError: null };

    try {
        return { user: autenticarBearer(authorization), authError: null };
    } catch (error) {
        if (!(error instanceof AuthenticationError)) throw error;
        return { user: null, authError: error };
    }
}

function exigirAutenticacao(context) {
    if (context.authError) throw context.authError;
    if (!context.user) throw new AuthenticationError();
    return context.user;
}

module.exports = {
    assertJwtSecret,
    criarToken,
    criarContextoAutenticacao,
    exigirAutenticacao
};

import jwt from 'jsonwebtoken';
import AuthenticationError from '../errors/AuthenticationError';
import type { AuthenticatedUser, AppContext } from '../types';

function getSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret || Buffer.byteLength(secret) < 32) {
        throw new Error('Defina JWT_SECRET com pelo menos 32 caracteres.');
    }
    return secret;
}

export function assertJwtSecret(): void {
    getSecret();
}

export function criarToken(usuario: Pick<AuthenticatedUser, 'id' | 'email'>): string {
    return jwt.sign(
        { email: usuario.email },
        getSecret(),
        { algorithm: 'HS256', subject: String(usuario.id), expiresIn: '1h' }
    );
}

function autenticarBearer(authorization: string): AuthenticatedUser {
    const match = /^Bearer\s+(\S+)$/i.exec(authorization || '');
    if (!match) {
        throw new AuthenticationError('Informe um token Bearer válido.');
    }

    let payload: string | jwt.JwtPayload;
    try {
        payload = jwt.verify(match[1], getSecret(), { algorithms: ['HS256'] });
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            throw new AuthenticationError('Token inválido ou expirado.');
        }
        throw error;
    }

    if (typeof payload === 'string') {
        throw new AuthenticationError('Token inválido ou expirado.');
    }

    const id = Number(payload.sub);
    if (!Number.isSafeInteger(id) || id < 1 || typeof payload.email !== 'string') {
        throw new AuthenticationError('Token inválido ou expirado.');
    }

    return { id, email: payload.email };
}

export function criarContextoAutenticacao(
    authorization: string | undefined
): Pick<AppContext, 'user' | 'authError'> {
    if (!authorization) return { user: null, authError: null };

    try {
        return { user: autenticarBearer(authorization), authError: null };
    } catch (error) {
        if (!(error instanceof AuthenticationError)) throw error;
        return { user: null, authError: error };
    }
}

export function exigirAutenticacao(context: Pick<AppContext, 'user' | 'authError'>): AuthenticatedUser {
    if (context.authError) throw context.authError;
    if (!context.user) throw new AuthenticationError();
    return context.user;
}


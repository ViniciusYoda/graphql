import ApplicationError from './ApplicationError';

export class AuthenticationError extends ApplicationError {
    constructor(message = 'Authentication required.') {
        super(message, { code: 'UNAUTHENTICATED' });
    }
}

export default AuthenticationError;

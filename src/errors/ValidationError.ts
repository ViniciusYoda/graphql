import ApplicationError from './ApplicationError';

export class ValidationError extends ApplicationError {
    constructor(message: string, extensions: Record<string, unknown> = {}) {
        super(message, {
            code: 'BAD_USER_INPUT',
            ...extensions
        });
    }
}

export default ValidationError;

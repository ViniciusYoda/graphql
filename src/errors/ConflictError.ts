import ApplicationError from './ApplicationError';

export class ConflictError extends ApplicationError {
    constructor(message: string, extensions: Record<string, unknown> = {}) {
        super(message, {
            code: 'CONFLICT',
            ...extensions
        });
    }
}

export default ConflictError;

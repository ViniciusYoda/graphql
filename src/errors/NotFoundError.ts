import ApplicationError from './ApplicationError';

export class NotFoundError extends ApplicationError {
    constructor(message: string, extensions: Record<string, unknown> = {}) {
        super(message, {
            code: 'NOT_FOUND',
            ...extensions
        });
    }
}

export default NotFoundError;

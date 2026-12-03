const ApplicationError = require('./ApplicationError');

class NotFoundError extends ApplicationError {
    constructor(message, extensions = {}) {
        super(message, {
            code: 'NOT_FOUND',
            ...extensions
        });
    }
}

module.exports = NotFoundError;

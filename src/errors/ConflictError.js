const ApplicationError = require('./ApplicationError');

class ConflictError extends ApplicationError {
    constructor(message, extensions = {}) {
        super(message, {
            code: 'CONFLICT',
            ...extensions
        });
    }
}

module.exports = ConflictError;

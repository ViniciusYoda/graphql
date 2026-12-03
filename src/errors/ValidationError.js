const ApplicationError = require('./ApplicationError');

class ValidationError extends ApplicationError {
    constructor(message, extensions = {}) {
        super(message, {
            code: 'BAD_USER_INPUT',
            ...extensions
        });
    }
}

module.exports = ValidationError;

const ApplicationError = require('./ApplicationError');

class AuthenticationError extends ApplicationError {
    constructor(message = 'Authentication required.') {
        super(message, { code: 'UNAUTHENTICATED' });
    }
}

module.exports = AuthenticationError;

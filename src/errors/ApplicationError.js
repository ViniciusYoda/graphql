const { GraphQLError } = require('graphql');

class ApplicationError extends GraphQLError {
    constructor(message, extensions = {}) {
        super(message, {
            extensions: {
                code: 'INTERNAL_SERVER_ERROR',
                ...extensions
            }
        });
        this.name = new.target.name;
    }
}

module.exports = ApplicationError;

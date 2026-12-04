import { GraphQLError } from 'graphql';

export class ApplicationError extends GraphQLError {
    constructor(message: string, extensions: Record<string, unknown> = {}) {
        super(message, {
            extensions: {
                code: 'INTERNAL_SERVER_ERROR',
                ...extensions
            }
        });
        this.name = new.target.name;
    }
}

export default ApplicationError;

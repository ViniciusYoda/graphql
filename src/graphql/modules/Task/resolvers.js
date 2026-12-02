const { GraphQLError } = require('graphql');
const idInteiro = require('../../../db/ids');

function erroTaskNaoEncontrada() {
    return new GraphQLError('Task not found.', {
        extensions: { code: 'TASK_NOT_FOUND' }
    });
}

function validarTitulo(title) {
    if (typeof title !== 'string' || !title.trim()) {
        throw new GraphQLError('Task title cannot be empty.', {
            extensions: { code: 'BAD_USER_INPUT', field: 'title' }
        });
    }
    return title.trim();
}

module.exports = {
    Query: {
        task(_parent, { id }, context) {
            return context.dataSources.tasks.findById(idInteiro(id));
        },
        tasks(_parent, _args, context) {
            return context.dataSources.tasks.findAll();
        }
    },
    Mutation: {
        createTask(_parent, { input }, context) {
            const task = {
                title: validarTitulo(input.title),
                description: input.description?.trim() || null,
                status: input.status
            };
            return context.dataSources.tasks.create(task);
        },
        async updateTask(_parent, { id, input }, context) {
            const updates = {};
            if (Object.prototype.hasOwnProperty.call(input, 'title')) {
                updates.title = validarTitulo(input.title);
            }
            if (Object.prototype.hasOwnProperty.call(input, 'description')) {
                updates.description = input.description?.trim() || null;
            }
            if (Object.prototype.hasOwnProperty.call(input, 'status')) {
                if (!input.status) {
                    throw new GraphQLError('Task status cannot be null.', {
                        extensions: { code: 'BAD_USER_INPUT', field: 'status' }
                    });
                }
                updates.status = input.status;
            }
            if (Object.keys(updates).length === 0) {
                throw new GraphQLError('Provide at least one field to update.', {
                    extensions: { code: 'BAD_USER_INPUT' }
                });
            }

            const task = await context.dataSources.tasks.update(idInteiro(id), updates);
            if (!task) throw erroTaskNaoEncontrada();
            return task;
        },
        async deleteTask(_parent, { id }, context) {
            const task = await context.dataSources.tasks.delete(idInteiro(id));
            if (!task) throw erroTaskNaoEncontrada();
            return task;
        }
    }
};

const ValidationError = require('../../../errors/ValidationError');
const NotFoundError = require('../../../errors/NotFoundError');
const { exigirAutenticacao } = require('../../../auth/jwt');
const idInteiro = require('../../../db/ids');

function erroTaskNaoEncontrada() {
    return new NotFoundError('Task not found.', { code: 'TASK_NOT_FOUND' });
}

function validarTitulo(title) {
    if (typeof title !== 'string' || !title.trim()) {
        throw new ValidationError('Task title cannot be empty.', { field: 'title' });
    }
    return title.trim();
}

module.exports = {
    Query: {
        task(_parent, { id }, context) {
            exigirAutenticacao(context);
            return context.dataSources.tasks.findById(idInteiro(id));
        },
        tasks(_parent, _args, context) {
            exigirAutenticacao(context);
            return context.dataSources.tasks.findAll();
        }
    },
    Mutation: {
        createTask(_parent, { input }, context) {
            exigirAutenticacao(context);
            const task = {
                title: validarTitulo(input.title),
                description: input.description?.trim() || null,
                status: input.status
            };
            return context.dataSources.tasks.create(task);
        },
        async updateTask(_parent, { id, input }, context) {
            exigirAutenticacao(context);
            const updates = {};
            if (Object.prototype.hasOwnProperty.call(input, 'title')) {
                updates.title = validarTitulo(input.title);
            }
            if (Object.prototype.hasOwnProperty.call(input, 'description')) {
                updates.description = input.description?.trim() || null;
            }
            if (Object.prototype.hasOwnProperty.call(input, 'status')) {
                if (!input.status) {
                    throw new ValidationError('Task status cannot be null.', { field: 'status' });
                }
                updates.status = input.status;
            }
            if (Object.keys(updates).length === 0) {
                throw new ValidationError('Provide at least one field to update.');
            }

            const task = await context.dataSources.tasks.update(idInteiro(id), updates);
            if (!task) throw erroTaskNaoEncontrada();
            return task;
        },
        async deleteTask(_parent, { id }, context) {
            exigirAutenticacao(context);
            const task = await context.dataSources.tasks.delete(idInteiro(id));
            if (!task) throw erroTaskNaoEncontrada();
            return task;
        }
    }
};

import type { GraphQLResolveInfo } from 'graphql';
import ValidationError from '../../../errors/ValidationError';
import NotFoundError from '../../../errors/NotFoundError';
import { exigirAutenticacao } from '../../../auth/jwt';
import idInteiro from '../../../db/ids';
import type { AppContext, Task, TaskStatus } from '../../../types';
import { publishTaskEvent, taskEventsPubSub, type TaskEvent } from '../../../realtime/taskEvents';

function erroTaskNaoEncontrada(): NotFoundError {
    return new NotFoundError('Task not found.', { code: 'TASK_NOT_FOUND' });
}

function validarTitulo(title: string | null | undefined): string {
    if (typeof title !== 'string' || !title.trim()) {
        throw new ValidationError('Task title cannot be empty.', { field: 'title' });
    }
    return title.trim();
}

interface TaskArgs {
    id: string;
}

interface CreateTaskArgs {
    input: { title: string; description?: string | null; status?: TaskStatus | null };
}

interface UpdateTaskArgs {
    id: string;
    input: { title?: string | null; description?: string | null; status?: TaskStatus | null };
}

export default {
    Query: {
        task(_parent: unknown, { id }: TaskArgs, context: AppContext, _info: GraphQLResolveInfo) {
            exigirAutenticacao(context);
            return context.dataSources.tasks.findById(idInteiro(id));
        },
        tasks(_parent: unknown, _args: Record<string, never>, context: AppContext, _info: GraphQLResolveInfo) {
            exigirAutenticacao(context);
            return context.dataSources.tasks.findAll();
        }
    },
    Mutation: {
        async createTask(
            _parent: unknown,
            { input }: CreateTaskArgs,
            context: AppContext,
            _info: GraphQLResolveInfo
        ): Promise<Task> {
            exigirAutenticacao(context);
            const task = {
                title: validarTitulo(input.title),
                description: input.description?.trim() || null,
                status: input.status ?? 'TODO'
            };
            const createdTask = await context.dataSources.tasks.create(task);
            await publishTaskEvent('CREATED', createdTask);
            return createdTask;
        },
        async updateTask(
            _parent: unknown,
            { id, input }: UpdateTaskArgs,
            context: AppContext,
            _info: GraphQLResolveInfo
        ): Promise<Task> {
            exigirAutenticacao(context);
            const updates: Partial<Task> = {};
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
            await publishTaskEvent('UPDATED', task);
            return task;
        },
        async deleteTask(
            _parent: unknown,
            { id }: TaskArgs,
            context: AppContext,
            _info: GraphQLResolveInfo
        ): Promise<Task> {
            exigirAutenticacao(context);
            const task = await context.dataSources.tasks.delete(idInteiro(id));
            if (!task) throw erroTaskNaoEncontrada();
            await publishTaskEvent('DELETED', task);
            return task;
        }
    },
    Subscription: {
        taskEvents: {
            subscribe(
                _parent: unknown,
                _args: Record<string, never>,
                context: AppContext,
                _info: GraphQLResolveInfo
            ): AsyncIterableIterator<TaskEvent> {
                exigirAutenticacao(context);
                return taskEventsPubSub.asyncIterableIterator<TaskEvent>('TASK_EVENTS');
            },
            resolve(payload: TaskEvent): TaskEvent {
                return payload;
            }
        }
    }
};

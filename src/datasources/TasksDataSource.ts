import type { Knex } from 'knex';
import type { Task } from '../types';

export default class TasksDataSource {
    constructor(private readonly db: Knex) {
        this.db = db;
    }

    findById(id: number | null): Promise<Task | undefined> {
        return this.db<Task>('tasks').where('id', id).first();
    }

    findAll(): Promise<Task[]> {
        return this.db<Task>('tasks').orderBy('id');
    }

    async create(task: Omit<Task, 'id'>): Promise<Task> {
        const [createdTask] = await this.db<Task>('tasks').insert(task).returning('*');
        return createdTask;
    }

    async update(id: number | null, updates: Partial<Task>): Promise<Task | undefined> {
        const [updatedTask] = await this.db<Task>('tasks')
            .where('id', id)
            .update(updates)
            .returning('*');
        return updatedTask;
    }

    async delete(id: number | null): Promise<Task | undefined> {
        const [deletedTask] = await this.db<Task>('tasks').where('id', id).del().returning('*');
        return deletedTask;
    }
}

class TasksDataSource {
    constructor(db) {
        this.db = db;
    }

    findById(id) {
        return this.db('tasks').where('id', id).first();
    }

    findAll() {
        return this.db('tasks').orderBy('id');
    }

    async create(task) {
        const [createdTask] = await this.db('tasks').insert(task).returning('*');
        return createdTask;
    }

    async update(id, updates) {
        const [updatedTask] = await this.db('tasks')
            .where('id', id)
            .update(updates)
            .returning('*');
        return updatedTask;
    }

    async delete(id) {
        const [deletedTask] = await this.db('tasks').where('id', id).del().returning('*');
        return deletedTask;
    }
}

module.exports = TasksDataSource;

import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('tasks', tabela => {
        tabela.increments('id');
        tabela.text('title').notNullable();
        tabela.text('description');
        tabela.enu('status', ['TODO', 'IN_PROGRESS', 'DONE']).notNullable().defaultTo('TODO');
    });
};

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('tasks');
};

import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable('usuarios', tabela => {
        tabela.text('password_hash');
    });
};

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable('usuarios', tabela => {
        tabela.dropColumn('password_hash');
    });
};

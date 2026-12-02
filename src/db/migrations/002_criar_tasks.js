exports.up = async function (knex) {
    await knex.schema.createTable('tasks', tabela => {
        tabela.increments('id');
        tabela.text('title').notNullable();
        tabela.text('description');
        tabela.enu('status', ['TODO', 'IN_PROGRESS', 'DONE']).notNullable().defaultTo('TODO');
    });
};

exports.down = async function (knex) {
    await knex.schema.dropTable('tasks');
};

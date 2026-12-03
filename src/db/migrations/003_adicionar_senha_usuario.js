exports.up = async function (knex) {
    await knex.schema.alterTable('usuarios', tabela => {
        tabela.text('password_hash');
    });
};

exports.down = async function (knex) {
    await knex.schema.alterTable('usuarios', tabela => {
        tabela.dropColumn('password_hash');
    });
};

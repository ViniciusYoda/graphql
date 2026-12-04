import type { Knex } from 'knex';
import usuarios from '../index';
import perfis from '../perfis';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('usuarios', tabela => {
        tabela.increments('id');
        tabela.text('nome').notNullable();
        tabela.text('email').notNullable();
        tabela.text('telefone_fixo');
        tabela.enu('status', ['ATIVO', 'INATIVO']).notNullable().defaultTo('ATIVO');
    });
    await knex.raw('CREATE UNIQUE INDEX usuarios_email_unico ON usuarios (lower(btrim(email)))');

    await knex.schema.createTable('perfis', tabela => {
        tabela.increments('id');
        tabela.integer('usuario_id').notNullable().unique()
            .references('id').inTable('usuarios').onDelete('CASCADE');
        tabela.text('bio').notNullable();
        tabela.text('cidade').notNullable();
    });

    await knex.schema.createTable('contatos', tabela => {
        tabela.increments('id');
        tabela.integer('usuario_id').notNullable().index()
            .references('id').inTable('usuarios').onDelete('CASCADE');
        tabela.enu('tipo', ['EMAIL', 'TELEFONE']).notNullable();
        tabela.text('valor').notNullable();
        tabela.unique(['usuario_id', 'tipo', 'valor'], { indexName: 'contatos_usuario_tipo_valor_unico' });
    });

    for (const { id, ...usuario } of usuarios) {
        const [registro] = await knex('usuarios').insert(usuario).returning('id');
        const perfil = perfis.find(perfil => perfil.usuarioId === id);
        if (perfil) {
            await knex('perfis').insert({
                usuario_id: registro.id,
                bio: perfil.bio,
                cidade: perfil.cidade
            });
        }
    }
};

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('contatos');
    await knex.schema.dropTable('perfis');
    await knex.schema.dropTable('usuarios');
};

import { join } from 'node:path';
import type { Knex } from 'knex';

const { DATABASE_URL } = process.env;
if (!DATABASE_URL) {
    throw new Error('Defina DATABASE_URL para conectar ao PostgreSQL.');
}

const config: Knex.Config = {
    client: 'pg',
    connection: DATABASE_URL,
    migrations: {
        directory: join(__dirname, 'src', 'db', 'migrations')
    }
};

export = config;

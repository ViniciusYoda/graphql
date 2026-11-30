const { join } = require('node:path');

const { DATABASE_URL } = process.env;
if (!DATABASE_URL) {
    throw new Error('Defina DATABASE_URL para conectar ao PostgreSQL.');
}

module.exports = {
    client: 'pg',
    connection: DATABASE_URL,
    migrations: {
        directory: join(__dirname, 'src', 'db', 'migrations')
    }
};

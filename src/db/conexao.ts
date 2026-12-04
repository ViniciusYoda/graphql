import knex from 'knex';
import config = require('../../knexfile');

export default function conectarBanco() {
    return knex(config);
}

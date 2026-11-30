const knex = require('knex');
const config = require('../../knexfile');

function conectarBanco() {
    return knex(config);
}

module.exports = conectarBanco;

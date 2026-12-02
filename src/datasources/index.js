const UsuariosDataSource = require('./UsuariosDataSource');
const ContatosDataSource = require('./ContatosDataSource');
const PerfisDataSource = require('./PerfisDataSource');

function criarDataSources(db) {
    return {
        usuarios: new UsuariosDataSource(db),
        contatos: new ContatosDataSource(db),
        perfis: new PerfisDataSource(db)
    };
}

module.exports = criarDataSources;

const UsuariosDataSource = require('./UsuariosDataSource');
const ContatosDataSource = require('./ContatosDataSource');
const PerfisDataSource = require('./PerfisDataSource');
const TasksDataSource = require('./TasksDataSource');

function criarDataSources(db) {
    return {
        usuarios: new UsuariosDataSource(db),
        contatos: new ContatosDataSource(db),
        perfis: new PerfisDataSource(db),
        tasks: new TasksDataSource(db)
    };
}

module.exports = criarDataSources;

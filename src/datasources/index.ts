import type { Knex } from 'knex';
import UsuariosDataSource from './UsuariosDataSource';
import ContatosDataSource from './ContatosDataSource';
import PerfisDataSource from './PerfisDataSource';
import TasksDataSource from './TasksDataSource';

export interface DataSources {
    usuarios: UsuariosDataSource;
    contatos: ContatosDataSource;
    perfis: PerfisDataSource;
    tasks: TasksDataSource;
}

export default function criarDataSources(db: Knex): DataSources {
    return {
        usuarios: new UsuariosDataSource(db),
        contatos: new ContatosDataSource(db),
        perfis: new PerfisDataSource(db),
        tasks: new TasksDataSource(db)
    };
}

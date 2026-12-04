import type { Knex } from 'knex';
import type { User, UserStatus } from '../types';

export default class UsuariosDataSource {
    constructor(private readonly db: Knex) {
        this.db = db;
    }

    findById(id: number | null): Promise<User | undefined> {
        return this.db<User>('usuarios').where('id', id).first();
    }

    findByEmail(email: string): Promise<User | undefined> {
        return this.db<User>('usuarios').whereRaw('lower(btrim(email)) = ?', [email]).first();
    }

    findFirst(): Promise<User | undefined> {
        return this.db<User>('usuarios').orderBy('id').first();
    }

    findByStatus(status: UserStatus): Promise<User[]> {
        return this.db<User>('usuarios').where({ status }).orderBy('id');
    }

    async create(usuario: Omit<User, 'id'>): Promise<User> {
        const [novoUsuario] = await this.db<User>('usuarios').insert(usuario).returning('*');
        return novoUsuario;
    }

    update(id: number | null, buildUpdates: (usuario: User) => Partial<User>): Promise<User | null> {
        return this.db.transaction(async trx => {
            const filtro = { id };
            const usuario = await trx<User>('usuarios').where(filtro).forUpdate().first();
            if (!usuario) return null;

            const [usuarioAtualizado] = await trx<User>('usuarios')
                .where(filtro)
                .update(buildUpdates(usuario))
                .returning('*');
            return usuarioAtualizado;
        });
    }

    async delete(id: number | null): Promise<User | undefined> {
        const [usuario] = await this.db<User>('usuarios').where('id', id).del().returning('*');
        return usuario;
    }
}

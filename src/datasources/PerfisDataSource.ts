import type { Knex } from 'knex';
import type { Profile } from '../types';

export default class PerfisDataSource {
    constructor(private readonly db: Knex) {
        this.db = db;
    }

    findByUsuarioId(usuarioId: number): Promise<Profile | undefined> {
        return this.db<Profile>('perfis').where('usuario_id', usuarioId).first();
    }
}

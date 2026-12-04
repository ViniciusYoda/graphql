import type { Knex } from 'knex';
import type { Contact } from '../types';

export default class ContatosDataSource {
    constructor(private readonly db: Knex) {
        this.db = db;
    }

    findByUsuarioId(usuarioId: number): Promise<Contact[]> {
        return this.db<Contact>('contatos').where('usuario_id', usuarioId).orderBy('id');
    }

    async create(contato: Omit<Contact, 'id'>): Promise<Contact> {
        const [novoContato] = await this.db<Contact>('contatos').insert(contato).returning('*');
        return novoContato;
    }

    async delete(id: number | null): Promise<Contact | undefined> {
        const [contato] = await this.db<Contact>('contatos').where('id', id).del().returning('*');
        return contato;
    }
}

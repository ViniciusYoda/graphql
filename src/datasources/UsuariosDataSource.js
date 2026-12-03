class UsuariosDataSource {
    constructor(db) {
        this.db = db;
    }

    findById(id) {
        return this.db('usuarios').where('id', id).first();
    }

    findByEmail(email) {
        return this.db('usuarios').whereRaw('lower(btrim(email)) = ?', [email]).first();
    }

    findFirst() {
        return this.db('usuarios').orderBy('id').first();
    }

    findByStatus(status) {
        return this.db('usuarios').where({ status }).orderBy('id');
    }

    async create(usuario) {
        const [novoUsuario] = await this.db('usuarios').insert(usuario).returning('*');
        return novoUsuario;
    }

    update(id, buildUpdates) {
        return this.db.transaction(async trx => {
            const filtro = { id };
            const usuario = await trx('usuarios').where(filtro).forUpdate().first();
            if (!usuario) return null;

            const [usuarioAtualizado] = await trx('usuarios')
                .where(filtro)
                .update(buildUpdates(usuario))
                .returning('*');
            return usuarioAtualizado;
        });
    }

    async delete(id) {
        const [usuario] = await this.db('usuarios').where('id', id).del().returning('*');
        return usuario;
    }
}

module.exports = UsuariosDataSource;

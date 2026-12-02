class ContatosDataSource {
    constructor(db) {
        this.db = db;
    }

    findByUsuarioId(usuarioId) {
        return this.db('contatos').where('usuario_id', usuarioId).orderBy('id');
    }

    async create(contato) {
        const [novoContato] = await this.db('contatos').insert(contato).returning('*');
        return novoContato;
    }

    async delete(id) {
        const [contato] = await this.db('contatos').where('id', id).del().returning('*');
        return contato;
    }
}

module.exports = ContatosDataSource;

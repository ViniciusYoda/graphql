class PerfisDataSource {
    constructor(db) {
        this.db = db;
    }

    findByUsuarioId(usuarioId) {
        return this.db('perfis').where('usuario_id', usuarioId).first();
    }
}

module.exports = PerfisDataSource;

function idInteiro(id) {
    const numero = Number(id);
    return Number.isInteger(numero) && numero > 0 && numero <= 2147483647 ? numero : null;
}

module.exports = idInteiro;

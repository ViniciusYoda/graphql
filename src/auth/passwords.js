const bcrypt = require('bcryptjs');

async function hashPassword(password) {
    return bcrypt.hash(password, 12);
}

async function verifyPassword(password, passwordHash) {
    if (!passwordHash) return false;
    return bcrypt.compare(password, passwordHash);
}

module.exports = { hashPassword, verifyPassword };

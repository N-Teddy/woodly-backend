const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../../config/database');
const User = require('../models/User');
const { HttpError } = require('../middlewares/error.middleware');

const register = async ({ firstName, lastName, email, phone, password }, userType) => {
    // Only these fields are stored, so a request cannot choose its own userType or id
    await db.getRepository(User).insert({
        firstName, lastName, email, phone, userType,
        password: await bcrypt.hash(password, 10)
    });
}

const login = async (email, password, requiredType) => {
    const user = await db.getRepository(User).findOne({ where: { email } });

    if (!user || !await bcrypt.compare(password, user.password)
        || (requiredType && user.userType !== requiredType)) {
        throw new HttpError(400, 'Invalid email or password.');
    }

    return jwt.sign(
        { userId: user.userId, firstName: user.firstName, lastName: user.lastName },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
}

const isAdmin = (userId) => db.getRepository(User).existsBy({ userId, userType: 'admin' });

// Makes cart changes and checkouts of one user run one after the other.
// Call it first in the transaction.
const lockUser = async (manager, userId) => {
    const user = await manager.findOne(User, { where: { userId }, lock: { mode: 'for_no_key_update' } });
    if (!user) {
        throw new HttpError(401, 'This account no longer exists.');
    }
}

module.exports = { register, login, isAdmin, lockUser }

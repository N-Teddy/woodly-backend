const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../../config/database');
const User = require('../models/User');


const hashPassword = async (password) => {
    try {
        const salt = await bcrypt.genSalt(10);
        return await bcrypt.hash(password, salt);
    } catch (error) {
        throw new Error('Invalid password: ' + error.message);
    }
}

const hashCompare = async (value, hash) => {
    try {
        return await bcrypt.compare(value, hash);
    } catch (error) {
        return false;
    }
}

const verifyIfIsUnique = async (field, value) => {

    return await db.getRepository(User).findOne({ where: { [field]: value } });

}

const register = async (data) => {

    const password = await hashPassword(data.password);
    data.password = password;
    data.userType = 'admin';

    await db.getRepository(User).insert(data);
    return {
        error: false,
        message: 'Admiin registered successfully.'
    }
}

const login = async (user, password) => {

    const compare = await hashCompare(password, user.password);
    if (!compare) {
        return {
            error: true,
            message: 'Invalid email or password.'
        }
    }

    const token = jwt.sign({ id: user._id }, 'secret_key', { expiresIn: '1h' });
    return {
        error: false,
        message: 'Login successful.',
        token: token
    }
}


module.exports = { verifyIfIsUnique, register, login }
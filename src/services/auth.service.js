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

    await db.getRepository(User).insert(data);
    return {
        error: false,
        message: 'User registered successfully.'
    }
}

const login = async (user, password) => {

    try {
        const compare = await hashCompare(password, user.password);
        if (!compare) {
            return {
                error: true,
                message: 'Invalid email or password.'
            }
        }

        const getUserInfo = await db.getRepository(User).findOne({ where: { email: user.email } });

        const token = jwt.sign(
            {
                userId: getUserInfo.userId,
                firstName: getUserInfo.firstName,
                lastName: getUserInfo.lastName
            },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        return {
            message: 'Login successful.',
            token: token,
        }
    } catch (error) {
        console.log(error);       
    }


}


module.exports = {verifyIfIsUnique, register, login}
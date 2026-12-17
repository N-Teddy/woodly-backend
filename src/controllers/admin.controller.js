const authService = require('../services/auth.service')

const register = async (req, res) => {
    await authService.register(req.body, 'admin');
    res.status(201).json({ error: false, message: 'Admin registered successfully.' });
}

const login = async (req, res) => {
    const token = await authService.login(req.body.email, req.body.password, 'admin');
    res.json({ error: false, message: 'Login successful.', token });
}

module.exports = { register, login }

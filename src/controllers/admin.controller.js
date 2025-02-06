const adminService = require('../services/admin.service')

const register = async (req, res) => {
    const create = await adminService.register(req.body);
    res.status(201).json(create);
}

const login = async (req, res) => {
    const verify = await adminService.login(req.user, req.body.password)
    if (!verify.error) {
        return res.json(verify)
    }

    return res.status(400).json(verify)
}


module.exports = { register, login, }
const adminService = require('../services/admin.service')

const verifyRegisterBody = async (req, res, next) => {
    const body = req.body;
    if (
        !body.firstName || !body.lastName ||
        !body.email || !body.phone ||
        !body.password
    ) {
        return res.status(400).json({
            error: true,
            message: 'Body must contain First Name, Last Name, Email, Phone and Password'
        });
    }

    next();
};

const verifyLoginBody = async (req, res, next) => {
    const body = req.body;
    if (!body.email || !body.password) {
        return res.status(400).json({
            error: true,
            message: 'Body must containc Email and Password.'
        });
    }

    const user = await adminService.verifyIfIsUnique('email', body.email);
    if (!user) {
        return res.status(400).json({
            error: true,
            message: 'Invalid email or password.'
        });
    }

    req.user = user;
    next();
};

module.exports = { verifyRegisterBody, verifyLoginBody }
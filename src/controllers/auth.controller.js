const authService = require('../services/auth.service')
// const { sendResetEmail } = require('../services/email.service');

const register = async (req, res) => {
    const create = await authService.register(req.body);
    res.status(201).json(create);
}

const login = async (req, res) => { 
    const verify = await authService.login(req.user, req.body.password)
    if (!verify.error) {
        return res.json(verify)
    }

    return res.status(400).json(verify)
}

// const forgotPassword = async (req, res) => {
//     const { email } = req.body;
//     const user = await authService.verifyIfIsUnique('email', email);

//     if (!user) {
//         return res.status(400).json({ error: true, message: "Email not found" });
//     }

//     // Generate reset token and send reset email (implement email sending)
//     const resetToken = authService.generateResetToken(user);
//     await sendResetEmail(user.email, resetToken);

//     res.status(200).json({ message: "Password reset link sent" });
// };

module.exports = {
    register, login,
    // forgotPassword
} 
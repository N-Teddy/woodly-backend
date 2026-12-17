const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const authService = require('../services/auth.service')
const { HttpError, asyncHandler } = require('./error.middleware');

const isText = (value) => typeof value === 'string' && value.trim() !== '';

const verifyRegisterBody = (req, res, next) => {
    const { firstName, lastName, email, phone, password } = req.body;

    if (![firstName, lastName, email, phone, password].every(isText)) {
        throw new HttpError(400, 'Body must contain First Name, Last Name, Email, Phone and Password');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new HttpError(400, 'Email is not valid.');
    }
    // bcrypt ignores everything after 72 bytes
    if (password.length < 8 || Buffer.byteLength(password) > 72) {
        throw new HttpError(400, 'Password must be at least 8 characters and at most 72 bytes long.');
    }

    next();
};

const verifyLoginBody = (req, res, next) => {
    if (!isText(req.body.email) || !isText(req.body.password)) {
        throw new HttpError(400, 'Body must contain Email and Password.');
    }

    next();
};

// shortcut: counts failed logins in this process's memory, use a shared store when running several instances
const limitLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: true, message: 'Too many failed logins. Try again later.' }
});

const authenticate = (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || '').split(' ');

    if (scheme !== 'Bearer' || !token) {
        throw new HttpError(401, 'Unauthorized access.');
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        throw new HttpError(401, 'Invalid or expired token.');
    }

    next();
};

// Checked in the database, so removing an admin takes effect immediately
const requireAdmin = [authenticate, asyncHandler(async (req, res, next) => {
    if (!await authService.isAdmin(req.user.userId)) {
        throw new HttpError(403, 'Admin access required.');
    }

    next();
})];

module.exports = { verifyRegisterBody, verifyLoginBody, limitLogin, authenticate, requireAdmin }

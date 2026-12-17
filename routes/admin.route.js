const { Router } = require('express');
const router = Router();

const adminController = require('../src/controllers/admin.controller')
const { verifyRegisterBody, verifyLoginBody, limitLogin, requireAdmin } = require('../src/middlewares/auth.middleware');
const { asyncHandler } = require('../src/middlewares/error.middleware');

// Only an admin can create another admin; woodly.sql explains how to create the first one
router.post('/register', requireAdmin, verifyRegisterBody, asyncHandler(adminController.register));
router.post('/login', limitLogin, verifyLoginBody, asyncHandler(adminController.login));

module.exports = router;

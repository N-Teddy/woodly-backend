const { Router } = require('express');
const router = Router();

const authController = require('../src/controllers/auth.controller');
const { verifyRegisterBody, verifyLoginBody, limitLogin } = require('../src/middlewares/auth.middleware');
const { asyncHandler } = require('../src/middlewares/error.middleware');

router.post('/register', verifyRegisterBody, asyncHandler(authController.register));
router.post('/login', limitLogin, verifyLoginBody, asyncHandler(authController.login));

module.exports = router;

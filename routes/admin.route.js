const { Router } = require('express');
const router = Router();

const adminController = require('../src/controllers/admin.controller')
const { verifyRegisterBody, verifyLoginBody } = require('../src/middlewares/admin.middleware');

router.post('/register', verifyRegisterBody, adminController.register);
router.post('/login', verifyLoginBody, adminController.login);

module.exports = router;
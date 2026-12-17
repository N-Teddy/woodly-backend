const { Router } = require('express');
const router = Router();

const indexController = require('../src/controllers/index.controller')
const { requireAdmin } = require('../src/middlewares/auth.middleware')
const { asyncHandler } = require('../src/middlewares/error.middleware')

router.post('/tag', requireAdmin, asyncHandler(indexController.tag))
router.post('/blog', requireAdmin, asyncHandler(indexController.blogCategory))

module.exports = router

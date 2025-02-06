const { Router } = require('express');
const router = Router();

const indexController = require('../src/controllers/index.controller')

// router.post('/category', indexController.category)
router.post('/tag', indexController.tag)
router.post('/blog', indexController.blogCategory)

module.exports = router
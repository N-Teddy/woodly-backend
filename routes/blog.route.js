const { Router } = require('express');
const router = Router();

const blogController = require('../src/controllers/blog.controller');
const { verifyPostBody } = require('../src/middlewares/blog.middleware')
const { requireAdmin } = require('../src/middlewares/auth.middleware')
const { asyncHandler } = require('../src/middlewares/error.middleware')

router.post('/create', requireAdmin, verifyPostBody, asyncHandler(blogController.addPost))
router.get('/getAll', asyncHandler(blogController.getPost))
router.get('/getOne/:id(\\d{1,9})', asyncHandler(blogController.getOnePost))
router.delete('/delete/:id(\\d{1,9})', requireAdmin, asyncHandler(blogController.deletePost))

module.exports = router

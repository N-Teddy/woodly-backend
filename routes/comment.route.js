const { Router } = require('express');
const router = Router();

const commentController = require('../src/controllers/comment.controller')
const { verifyCommentBody } = require('../src/middlewares/comment.middleware')
const { authenticate } = require('../src/middlewares/auth.middleware')
const { asyncHandler } = require('../src/middlewares/error.middleware')

router.post('/create', authenticate, verifyCommentBody, asyncHandler(commentController.addComment))
router.get('/getAll', asyncHandler(commentController.getComment))
router.delete('/delete/:id(\\d{1,9})', authenticate, asyncHandler(commentController.deleteComment))

module.exports = router;

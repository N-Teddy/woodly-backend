const { Router } = require('express');
const router = Router();

const commentController = require('../src/controllers/comment.controller')
const { verifyCommentBody } = require('../src/middlewares/comment.middleware')

router.post('/create', verifyCommentBody, commentController.addComment)
router.get('/getAll', commentController.getComment)
router.delete('/delete', commentController.deleteComment)

module.exports = router;
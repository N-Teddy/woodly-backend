const db = require('../../config/database')
const { BlogPost, Comment } = require('../models')
const authService = require('../services/auth.service')
const { HttpError } = require('../middlewares/error.middleware')

const addComment = async (req, res) => {
    const { content, blogPostId } = req.body

    const post = await db.getRepository(BlogPost).findOne({ where: { blogPostId } })
    if (!post) {
        throw new HttpError(400, 'Invalid blog post id.')
    }

    const data = await db.getRepository(Comment).save({
        content,
        blogPostId: post.blogPostId,
        postAuthorId: post.userId,
        userId: req.user.userId
    })
    res.status(201).json({ message: 'Comment added successfully', data })
}

const getComment = async (req, res) => {
    res.status(200).json(await db.getRepository(Comment).find({ order: { commentId: 'ASC' } }))
}

const deleteComment = async (req, res) => {
    const comments = db.getRepository(Comment)
    const comment = await comments.findOne({ where: { commentId: req.params.id } })
    if (!comment) {
        throw new HttpError(404, 'Comment not found')
    }
    if (comment.userId !== req.user.userId && !await authService.isAdmin(req.user.userId)) {
        throw new HttpError(403, 'You can only delete your own comments.')
    }

    await comments.delete({ commentId: comment.commentId })
    res.status(200).json({ message: 'Comment deleted successfully' })
}

module.exports = { addComment, getComment, deleteComment }

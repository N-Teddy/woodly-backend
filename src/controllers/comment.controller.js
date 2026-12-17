const db = require('../../config/database')
const { Comment } = require('../models')

const addComment = async (req, res) => {
    try {
        const comment = req.body
        const comments = db.getRepository(Comment)
        const { identifiers: [{ commentId }] } = await comments.insert(comment)
        
        const fullComment = await comments.findOne({
            where: { commentId }
        })

        res.status(201).json({
            message: 'Comment added successfully',
            data: fullComment
        })

    } catch (error) {
        console.log(error)
    }
}

const getComment = async (req, res) => { 
    try {
        const comments = await db.getRepository(Comment).find({ order: { commentId: 'ASC' } })
        res.status(200).json(comments)
    } catch (error) {
        console.log(error)
    }
}

const deleteComment = async (req, res) => {
    const { id } = req.params
    
    try {
        const comments = db.getRepository(Comment)
        const comment = await comments.findOne({
            where: { commentId: id }
        })
        
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' })
        }

        await comments.delete({ commentId: comment.commentId })
        res.status(200).json({ message: 'Comment deleted successfully' })
    } catch (error) {
        console.log(error)
    }
}

module.exports = {addComment, getComment, deleteComment}
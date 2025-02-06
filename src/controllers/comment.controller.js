const { Comment } = require('../models')

const addComment = async (req, res) => {
    try {
        const comment = req.body
        const add = await new Comment(comment).save()
        
        const fullComment = await Comment.findOne({
            where: { commentId: add.commentId }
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
        const comments = await Comment.findAll()
        res.status(200).json(comments)
    } catch (error) {
        console.log(error)
    }
}

const deleteComment = async (req, res) => {
    const { id } = req.params
    
    try {
        const comment = await Comment.findOne({
            where: { commentId: id }
        })
        
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' })
        }

        await comment.destroy()
        res.status(200).json({ message: 'Comment deleted successfully' })
    } catch (error) {
        console.log(error)
    }
}

module.exports = {addComment, getComment, deleteComment}
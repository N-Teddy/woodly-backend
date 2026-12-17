const db = require('../../config/database')
const BlogPost = require('../models/BlogPost')

const verifyCommentBody = async (req, res, next) => {
    const { content, userId, postAuthorId, blogPostId } = req.body;

    if (!content || !userId || !blogPostId || !postAuthorId) {
        return res.status(400).json({
            error: true,
            message: 'All fields are required.'
        });
    }

    // verify if post exist
    // (PostgreSQL rejects a non-integer id instead of matching nothing)
    const post = /^\d{1,9}$/.test(blogPostId)
        && await db.getRepository(BlogPost).findOne({ where: { blogPostId } });
    if (!post) {
        return res.status(400).json({
            error: true,
            message: 'Invalid blog post id.'
        });
    }
    
    next()
    
}

module.exports = {verifyCommentBody};
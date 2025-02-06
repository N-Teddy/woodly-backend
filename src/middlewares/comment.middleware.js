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
    const post = await BlogPost.findByPk(blogPostId);
    if (!post) {
        return res.status(400).json({
            error: true,
            message: 'Invalid blog post id.'
        });
    }
    
    next()
    
}

module.exports = {verifyCommentBody};
const { HttpError } = require('./error.middleware')

const verifyCommentBody = (req, res, next) => {
    if (!req.body.content || !req.body.blogPostId) {
        throw new HttpError(400, 'All fields are required.')
    }

    next()
}

module.exports = { verifyCommentBody };

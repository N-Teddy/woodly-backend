const BlogCategory = require('../models/BlogCategory')
const BlogTag = require('../models/BlogTag')
const { findAllByName } = require('../services/lookup.service')
const { HttpError, asyncHandler } = require('./error.middleware')

const verifyPostBody = asyncHandler(async (req, res, next) => {
    const { title, content, category, tag } = req.body

    if (!title || !content || !category || !tag) {
        throw new HttpError(400, 'All fields are required.')
    }

    req.blog = {
        title,
        content,
        userId: req.user.userId,
        Categories: await findAllByName(BlogCategory, 'categoryName', category),
        Tags: await findAllByName(BlogTag, 'tagName', tag)
    }
    next()
})

module.exports = { verifyPostBody }

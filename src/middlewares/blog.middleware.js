const BlogCategory = require('../models/BlogCategory')
const BlogPost = require('../models/BlogPost')
const User = require('../models/User')
const BlogTag = require('../models/BlogTag')
const blogService = require('../services/blog.service')

const verifyPostBody = async (req, res, next) => {
    const { title, content, userId, category, tag } = req.body

    // check if all entries are provided
    if (!title || !content || !userId || !category || !tag) {
        return res.status(400).json({
            error: true,
            message: 'All fields are required.'
        })
    }

    // check if title already exist
    const existingTitle = await blogService.verifyIfIsUnique(BlogPost, 'title', title)
    if (existingTitle) {
        return res.status(400).json({
            error: true,
            message: 'Title already exists for this user.'
        })
    }

    // check if category exists
    if (category && category.length > 0) {
        const validCategory = await BlogCategory.findAll({
            where: {
                categoryName: category
            }
        })

        if (validCategory.length !== category.length) {
            return res.status(400).json({
                error: true,
                message: 'Invalid category(s).'
            })
        } 

    }

    // check if tag exists
    if (tag && tag.length > 0) {
        const validTag = await BlogTag.findAll({
            where: {
                tagName: tag
            },
            attributes: ['blogTagId']
        })

        if (validTag.length!== tag.length) {
            return res.status(400).json({
                error: true,
                message: 'Invalid tag(s).'
            })
        }
    }

    // check if user is admin
    const user = await User.findOne({
        where: { UserId: userId },
        attributes: ['userType'] // Only fetch the role field for efficiency
    });

    // Check if the user exists and has an admin role
    if (!user) {
        return { isAdmin: false, error: "User not found" };
    } else if (user.role === 'admin') {
        return { isAdmin: true };
    }
    
    const categories = await BlogCategory.findAll({
        where: {
            categoryName: category
        },
        attributes: ['blogCategoryId']
    })

    const tags = await BlogTag.findAll({
        where: {
            tagName: tag
        },
        attributes: ['blogTagId']
    })

    const categoryId = categories.map(category => category.blogCategoryId);
    const tagId = tags.map(tag => tag.blogTagId);
    const blog = {title, content, userId}

    req.blog = blog;
    req.category = categoryId;
    req.tag = tagId;
    next()

}

module.exports = {verifyPostBody}
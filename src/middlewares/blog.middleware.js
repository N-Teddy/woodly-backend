const { In } = require('typeorm')
const db = require('../../config/database')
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

    // PostgreSQL rejects a non-integer id instead of matching nothing
    if (!/^\d{1,9}$/.test(userId)) {
        return res.status(400).json({
            error: true,
            message: 'Invalid user id.'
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
        const validCategory = await db.getRepository(BlogCategory).find({
            where: {
                categoryName: In([].concat(category))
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
        const validTag = await db.getRepository(BlogTag).find({
            where: {
                tagName: In([].concat(tag))
            },
            select: { blogTagId: true }
        })

        if (validTag.length!== tag.length) {
            return res.status(400).json({
                error: true,
                message: 'Invalid tag(s).'
            })
        }
    }

    // check if user is admin
    const user = await db.getRepository(User).findOne({
        where: { userId },
        select: { userType: true } // Only fetch the role field for efficiency
    });

    // Check if the user exists and has an admin role
    if (!user) {
        return { isAdmin: false, error: "User not found" };
    } else if (user.role === 'admin') {
        return { isAdmin: true };
    }
    
    const categories = await db.getRepository(BlogCategory).find({
        where: {
            categoryName: In([].concat(category))
        },
        select: { blogCategoryId: true }
    })

    const tags = await db.getRepository(BlogTag).find({
        where: {
            tagName: In([].concat(tag))
        },
        select: { blogTagId: true }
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
const db = require('../../config/database')
const BlogTag = require('../models/BlogTag')
const BlogCategory = require('../models/BlogCategory')

const tag = async (req, res) => {
    const { tagName } = req.body
    res.status(201).json(await db.getRepository(BlogTag).save({ tagName }));
}

const blogCategory = async (req, res) => {
    const { categoryName } = req.body;
    res.status(201).json(await db.getRepository(BlogCategory).save({ categoryName }));
}

module.exports = { tag, blogCategory };

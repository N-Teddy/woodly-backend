const db = require('../../config/database')
const BlogTag = require('../models/BlogTag')
const BlogCategory = require('../models/BlogCategory')


const tag = async (req, res) => { 
    try {
        const { tagName } = req.body
        const tag = await db.getRepository(BlogTag).save({ tagName });
        res.status(201).json(tag);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const blogCategory = async (req, res) => { 
    try {
        const { categoryName } = req.body;
        const category = await db.getRepository(BlogCategory).save({ categoryName });
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = { tag, blogCategory };
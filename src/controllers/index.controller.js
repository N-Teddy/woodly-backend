const Category = require('../models/Category')
const BlogTag = require('../models/BlogTag')
const BlogCategory = require('../models/BlogCategory')


const tag = async (req, res) => { 
    try {
        const { tagName } = req.body
        const tag = await BlogTag.create({ tagName });
        res.status(201).json(tag);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const blogCategory = async (req, res) => { 
    try {
        const { categoryName } = req.body;
        const category = await BlogCategory.create({ categoryName });
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = { tag, blogCategory };
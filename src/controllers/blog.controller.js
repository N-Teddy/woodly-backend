const db = require('../../config/database')
const { BlogPost } = require('../models')
const { HttpError } = require('../middlewares/error.middleware')

const relations = { Tags: true, Categories: true }

const addPost = async (req, res) => {
    res.status(201).json(await db.getRepository(BlogPost).save(req.blog))
}

const getPost = async (req, res) => {
    res.status(200).json(await db.getRepository(BlogPost).find({ relations, order: { blogPostId: 'ASC' } }))
}

const getOnePost = async (req, res) => {
    const post = await db.getRepository(BlogPost).findOne({ where: { blogPostId: req.params.id }, relations })
    if (!post) {
        throw new HttpError(404, 'Post not found')
    }

    res.status(200).json(post)
}

const deletePost = async (req, res) => {
    const { affected } = await db.getRepository(BlogPost).delete({ blogPostId: req.params.id })
    if (!affected) {
        throw new HttpError(404, 'Post not found')
    }

    res.status(200).json({ error: false, message: 'Post deleted successfully' })
}

module.exports = { addPost, getPost, getOnePost, deletePost }

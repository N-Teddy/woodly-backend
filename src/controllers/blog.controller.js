const blogService = require('../services/blog.service')
const db = require('../../config/database')
const { BlogPost } = require('../models')

const addPost = async (req, res) => {
    const add = await blogService.addPost(req.blog, req.category, req.tag)
    res.status(201).json(add)               
}

const getPost = async (req, res) => {
    try {
        const posts = await db.getRepository(BlogPost).find({
            relations: { Tags: true, Categories: true },
            order: { blogPostId: 'ASC' }
        });
        res.status(200).json(posts)
    } catch (error) {
        console.log(error);
        
    }
}

const getOnePost = async (req, res) => {
    const { id } = req.params
    
    try {
        const post = await db.getRepository(BlogPost).findOne({
            where: { blogPostId: id },
            relations: { Tags: true, Categories: true }
        })

        if (!post) {
            return res.status(404).json({ message: 'Post not found' })      
        }

        res.status(200).json(post)
    } catch (error) {
        console.log(error)
    }
}

const deleteOneProduct = async (req, res) => {
    const { id } = req.params

    try {
        const posts = db.getRepository(BlogPost)
        const post = await posts.findOne({ where: { blogPostId: id } })

        if (!post) {
            return res.status(404).json({ message: 'Post not found' })
        }

        await posts.delete({ blogPostId: post.blogPostId });

        res.status(200).json({
            error: false,
            message: 'Post deleted successfully'
        })

    } catch (error) {
        console.log(error);
        
    }
}

module.exports = {addPost, getPost, getOnePost, deleteOneProduct}
const blogService = require('../services/blog.service')
const { BlogPost, BlogCategory, BlogTag} = require('../models')

const addPost = async (req, res) => {
    const add = await blogService.addPost(req.blog, req.tag, req.category)
    res.status(201).json(add)               
}

const getPost = async (req, res) => {
    try {
        const posts = await BlogPost.findAll({
            include: [
                {
                    model: BlogTag,
                    as: 'Tags',
                    through: { attributes: [] },
                    required: false,
                },
                {
                    model: BlogCategory,
                    as: 'Categories',
                    through: { attributes: [] },
                    required: false,
                }
            ],
            distinct: true,
            logging: console.log
        });
        res.status(200).json(posts)
    } catch (error) {
        console.log(error);
        
    }
}

const getOnePost = async (res, req) => {
    const { id } = res.params
    
    try {
        const post = await BlogPost.findOne({
            where: { blogPostId: id },
            include: [
                {
                    model: BlogTag,
                    as: 'Tags',
                },
                {
                    model: BlogCategory,
                    as: 'Categories', // This alias should match the alias defined in the relationship
                }
            ]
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
        const post = await BlogPost.findOne({
            where: { blogPostId: id },
            include: [
                {
                    model: BlogTag,
                    as: 'Tags',
                },
                {
                    model: BlogCategory,
                    as: 'Categories', // This alias should match the alias defined in the relationship
                }
            ]
        })

        if (!post) {
            return res.status(404).json({ message: 'Post not found' })
        }

        await post.destroy();

        res.status(200).json({
            error: false,
            message: 'Post deleted successfully'
        })

    } catch (error) {
        console.log(error);
        
    }
}

module.exports = {addPost, getPost, getOnePost, deleteOneProduct}
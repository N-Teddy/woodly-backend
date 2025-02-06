const BlogCategory = require('../models/BlogCategory');
const BlogXCategory = require('../models/BlogXCategory');
const PostTag = require('../models/PostTag')
const { BlogPost, BlogTag } = require('../models')

const verifyIfIsUnique = async (model, field, value) => {

    return await model.findOne({ where: { [field]: value } });

}

const addPost = async (blog, category, tag) => {
    try {
        // create the post
        const post = new BlogPost(blog)
        const savedPost = await post.save();

        // create category
        const postCategory = category.map((category) => ({
            blogCategoryId: category,
            blogPostId: post.blogPostId,
        }))
        console.log(postCategory)
        await BlogXCategory.bulkCreate(postCategory);

        // create tag
        const postTag = tag.map((tag) => ({
            blogTagId: tag,
            blogPostId: post.blogPostId,
        }))
        await PostTag.bulkCreate(postTag);

        return fullPost = await BlogPost.findOne({
            where: { blogPostId: savedPost.blogPostId },
            include: [
                {
                    model: BlogTag,
                    as: 'Tags',
                    through: {attributes: []},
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

    } catch (error) {
        console.log(error);
        
    }
}

module.exports = { verifyIfIsUnique, addPost };
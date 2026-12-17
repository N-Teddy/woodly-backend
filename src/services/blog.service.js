const db = require('../../config/database')
const { BlogPost } = require('../models')

const verifyIfIsUnique = async (model, field, value) => {

    return await db.getRepository(model).findOne({ where: { [field]: value } });

}

const addPost = async (blog, category, tag) => {
    try {
        const posts = db.getRepository(BlogPost)

        // create the post and link its categories and tags
        const { blogPostId } = await posts.save({
            ...blog,
            Categories: category.map(blogCategoryId => ({ blogCategoryId })),
            Tags: tag.map(blogTagId => ({ blogTagId }))
        })

        return await posts.findOne({
            where: { blogPostId },
            relations: { Tags: true, Categories: true }
        });

    } catch (error) {
        console.log(error);
        
    }
}

module.exports = { verifyIfIsUnique, addPost };

const db = require('../../config/database')
const { Product } = require('../models')

const verifyIfIsUnique = async (model, field, value) => {

    return await db.getRepository(model).findOne({ where: { [field]: value } });

}

const addProduct = async (product, images, category) => {

    console.log(category);

    // Validate input
    if (!images.length) {
        throw new Error('At least one image is required.');
    }

    const products = db.getRepository(Product);

    // Create the product with its images and link its categories
    const categoryArray = Array.isArray(category) ? category : [category]; // Ensure it's an array
    const { productId } = await products.save({
        ...product,
        Images: images.map(imageUrl => ({ imageUrl })),
        Categories: categoryArray.map(categoryId => ({ categoryId }))
    });

    // Retrieve the full product with associations
    const fullProduct = await products.findOne({
        where: { productId },
        relations: { Categories: true, Images: true },
        order: { Images: { productImageId: 'ASC' } }
    });

    return {
        message: 'Product created successfully!',
        product: fullProduct
    };
};

module.exports = {
    addProduct,
    // ... other service methods
};



module.exports = { verifyIfIsUnique, addProduct };

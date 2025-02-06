
const ProductCategory = require('../models/ProductCategory')
const { ProductImage, Product, Category } = require('../models')

const verifyIfIsUnique = async (model, field, value) => {

    return await model.findOne({ where: { [field]: value } });

}

const addProduct = async (product, images, category) => {

    console.log(category);

    // Validate input
    if (!images.length) {
        throw new Error('At least one image is required.');
    }

    // Create the product
    const createdProduct = await Product.create(product);

    // Save associated images
    const imageRecords = images.map(imagePath => ({
        productId: createdProduct.productId,
        imageUrl: imagePath,
    }));
    await ProductImage.bulkCreate(imageRecords);

    // Associate product with categories
    const categoryArray = Array.isArray(category) ? category : [category]; // Ensure it's an array
    await createdProduct.addCategories(categoryArray);

    // Retrieve the full product with associations
    const fullProduct = await Product.findOne({
        where: { productId: createdProduct.productId },
        include: [
            {
                model: Category,
                as: 'Categories',
                through: { attributes: [] }, // Exclude join table attributes
                required: false
            },
            {
                model: ProductImage,
                as: 'Images',
                attributes: ['productImageId', 'productId', 'imageUrl'],
                required: false
            }
        ],
        distinct: true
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

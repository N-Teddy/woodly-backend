const db = require('../../config/database')
const { Product, ProductImage } = require('../models')
const { HttpError } = require('../middlewares/error.middleware')

const withDetails = {
    relations: { Categories: true, Images: true },
    order: { productId: 'ASC', Images: { productImageId: 'ASC' } }
};

const getProducts = () => db.getRepository(Product).find(withDetails);

const getProduct = async (productId) => {
    const product = await db.getRepository(Product).findOne({ where: { productId }, ...withDetails });
    if (!product) {
        throw new HttpError(404, 'Product not found.');
    }
    return product;
}

const addProduct = async (product, images) => {
    // Saved in one transaction, together with its images and category links
    const { productId } = await db.getRepository(Product).save({
        ...product,
        Images: images.map(imageUrl => ({ imageUrl }))
    });

    return getProduct(productId);
};

const updateProduct = async (productId, changes, images) => {
    await db.transaction(async (manager) => {
        const product = await manager.findOne(Product, { where: { productId } });
        if (!product) {
            throw new HttpError(404, 'Product not found.');
        }

        await manager.save(Product, Object.assign(product, changes));

        if (images.length) {
            await manager.delete(ProductImage, { productId });
            await manager.insert(ProductImage, images.map(imageUrl => ({ imageUrl, productId })));
        }
    });

    return getProduct(productId);
}

module.exports = { getProducts, getProduct, addProduct, updateProduct };

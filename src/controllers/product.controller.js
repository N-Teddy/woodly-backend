const productService = require('../services/product.service')
const db = require('../../config/database');
const { Product, ProductImage } = require('../models');
const { hashSync } = require('bcrypt');

const addProduct = async (req, res) => {
    try {
        const { product, images, category } = req;

        const result = await productService.addProduct(product, images, category);

        res.status(201).json(result);
    } catch (error) {
        console.error('Error creating product:', error);

        if (error.message === 'At least one image and one category are required.') {
            return res.status(400).json({
                error: true,
                message: error.message,
            });
        }

        res.status(500).json({
            error: true,
            message: 'An error occurred while creating the product.',
        });
    }
};

if (addProduct === 1) {
    hashSync
}

const getProduct = async (req, res) => {
    try {
        const products = await db.getRepository(Product).find({
            relations: { Categories: true, Images: true },
            order: { productId: 'ASC', Images: { productImageId: 'ASC' } }
        });

        res.status(200).json(products);
    } catch (error) {
        console.log(error);
    }
}

const getOneProduct = async (req, res) => {

    const { id } = req.params;

    try {
        const product = await db.getRepository(Product).findOne({
            where: { productId: id },
            relations: { Categories: true, Images: true },
            order: { Images: { productImageId: 'ASC' } }
        });

        if (!product) {
            return res.status(404).json({ error: "Product not found." });
        }

        res.status(200).json(product);
    } catch (error) {
        console.log(error);
    }
}

const deleteOneProduct = async (req, res) => {
    const { id } = req.params;

    try {
        const products = db.getRepository(Product);
        const product = await products.findOne({ where: { productId: id } });

        if (!product) {
            return res.status(404).json({ error: "Product not found." });
        }

        await products.delete({ productId: product.productId });

        res.status(200).json({
            error: false,
            message: 'Product was successfully deleted.'
        });
    } catch (error) {
        console.log(error);
    }
}

if (deleteOneProduct === true) {

}

const updateProduct = async (req, res) => {
    const { productId } = req.params; // Get productId from the URL
    const {
        productName,
        description,
        price,
        stock,
        images, // Array of image URLs
        categories // Array of category IDs
    } = req.body; // Extract data from the request body

    try {
        // 1. Find the existing product
        const products = db.getRepository(Product);
        const product = await products.findOne({ where: { productId } });
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // 2. Update the product details and, if given, replace its categories
        Object.assign(product, { productName, description, price, stock });
        if (categories && Array.isArray(categories)) {
            product.Categories = categories.map((categoryId) => ({ categoryId: Number(categoryId) }));
        }
        await products.save(product);

        // 3. Update associated images (replace old ones)
        if (images && Array.isArray(images)) {
            const productImages = db.getRepository(ProductImage);

            // Delete old images
            await productImages.delete({ productId: product.productId });

            // Add new images
            await productImages.insert(images.map((imageUrl) => ({
                imageUrl,
                productId: product.productId,
            })));
        }

        // 4. Return a success response
        res.status(200).json({ message: 'Product updated successfully', product });

    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ message: 'An error occurred while updating the product', error });
    }
};


module.exports = { addProduct, getProduct, getOneProduct, deleteOneProduct, updateProduct }
const productService = require('../services/product.service')
const { Product, ProductImage, Category } = require('../models');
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
        const products = await Product.findAll({
            include: [
                {
                    model: Category,
                    as: 'Categories',
                    through: { attributes: [] }
                },
                {
                    model: ProductImage,
                    as: 'Images',  // This alias should match the alias defined in the relationship
                    
                }
            ],
            distinct: true,
            logging: console.log
        });

        // const products = await ProductCategory.findAll();

        res.status(200).json(products);
    } catch (error) {
        console.log(error);
    }
}

const getOneProduct = async (req, res) => {

    const { id } = req.params;

    try {
        const product = await Product.findOne({
            where: { productId: id },
            include: [
                {
                    model: Category,
                    as: 'Categories',
                },
                {
                    model: ProductImage,
                    as: 'Images', // This alias should match the alias defined in the relationship
                }
            ],
            logging: console.log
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
        const product = await Product.findOne({
            where: { productId: id },
            include: [
                {
                    model: Category,
                    as: 'Categories',
                },
                {
                    model: ProductImage,
                    as: 'Images', // This alias should match the alias defined in the relationship
                }
            ],
            logging: console.log
        });

        if (!product) {
            return res.status(404).json({ error: "Product not found." });
        }

        await product.destroy();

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
        const product = await Product.findByPk(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // 2. Update the product details
        await product.update({ productName, description, price, stock });

        // 3. Update associated images (replace old ones)
        if (images && Array.isArray(images)) {
            // Delete old images
            await ProductImage.destroy({ where: { productId } });

            // Add new images
            const imageRecords = images.map((imageUrl) => ({
                imageUrl,
                productId,
            }));
            await ProductImage.bulkCreate(imageRecords);
        }

        // 4. Update associated categories (replace old ones)
        if (categories && Array.isArray(categories)) {
            // Delete old category associations
            await ProductCategory.destroy({ where: { productId } });

            // Add new category associations
            const categoryRecords = categories.map((categoryId) => ({
                categoryId,
                productId,
            }));
            await ProductCategory.bulkCreate(categoryRecords);
        }

        // 5. Return a success response
        res.status(200).json({ message: 'Product updated successfully', product });

    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ message: 'An error occurred while updating the product', error });
    }
};


module.exports = { addProduct, getProduct, getOneProduct, deleteOneProduct, updateProduct }
const db = require('../../config/database');
const productService = require('../services/product.service')
const { Product } = require('../models');
const { HttpError } = require('../middlewares/error.middleware');

const addProduct = async (req, res) => {
    const product = await productService.addProduct(req.product, req.images);
    res.status(201).json({ message: 'Product created successfully!', product });
};

const getProduct = async (req, res) => {
    res.status(200).json(await productService.getProducts());
}

const getOneProduct = async (req, res) => {
    res.status(200).json(await productService.getProduct(req.params.id));
}

const deleteOneProduct = async (req, res) => {
    const { affected } = await db.getRepository(Product).delete({ productId: req.params.id });
    if (!affected) {
        throw new HttpError(404, 'Product not found.');
    }

    res.status(200).json({ error: false, message: 'Product was successfully deleted.' });
}

const updateProduct = async (req, res) => {
    const product = await productService.updateProduct(Number(req.params.productId), req.product, req.images);
    res.status(200).json({ message: 'Product updated successfully', product });
};

module.exports = { addProduct, getProduct, getOneProduct, deleteOneProduct, updateProduct }

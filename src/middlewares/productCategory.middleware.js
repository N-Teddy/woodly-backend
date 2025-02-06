const Category = require('../models/Category')
const productService = require('../services/product.service')


const verifyProductCategoryBody = async (req, res, next) => {
    console.log('req.file:', req.file); // Logs the uploaded file
    console.log('req.body:', req.body); // Logs the body data

    const { categoryName } = req.body;
    const categoryImage = req.file ? `uploads/${req.file.filename}` : null;

    if (!categoryImage || !categoryName) {
        return res.status(400).json({ error: 'Name and image are required.' });
    }

    const catName = await productService.verifyIfIsUnique(Category , 'categoryName', categoryName);
    if (catName) {
        return res.status(400).json({
            error: true,
            message: 'Category already exist.'
        });
    }

    next();
};


module.exports = { verifyProductCategoryBody };
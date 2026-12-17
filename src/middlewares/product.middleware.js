const productService = require('../services/product.service')
const Category = require('../models/Category')
const Product = require('../models/Product')
const { In } = require('typeorm');
const db = require('../../config/database');

const verifyProductBody = async (req, res, next) => {

    if (!req.is("multipart/form-data")) {
        return res.status(400).json({ message: "Invalid content type, expected multipart/form-data" });
    }

    const { productName, description, price, stock, category } = req.body;  


    // Map image file pathsb    
    const images = req.files ? req.files.map(file => `${file.filename}`) : []; 
     
    // Check if all entries are provided  
    if (!productName || !description || !price
        || !stock || images.length === 0 || !category) {    
        return res.status(400).json({
            error: true,
            message: 'All fields are required, including at least one image.',
        });
    }

    // Check if product name already exists
    const productname = await productService.verifyIfIsUnique(Product, 'productName', productName);
    if (productname) {
        return res.status(400).json({
            error: true,
            message: 'Product already exists.'
        });
    }
      

    // Check if category exists
    const categories = await db.getRepository(Category).find({
        where: {
            categoryName: In([].concat(category))
        },
        select: { categoryId: true } // Only select the `categoryId` field
    });

    const categoryId = categories.map(category => category.categoryId);

    if (!categories) {
        return res.status(400).json({ error: 'category does not exist' });
    }

    // Add data to `req` for use in the controller
    req.product = { productName, description, price, stock };
    req.images = images;
    req.category = categoryId;
    
    next();
};

module.exports = { verifyProductBody };  
const Category = require('../models/Category')
const { findAllByName } = require('../services/lookup.service')
const { HttpError, asyncHandler } = require('./error.middleware')

// Images are required to create a product; on update, leaving them out keeps the current ones
const verifyProductBody = ({ imagesRequired }) => asyncHandler(async (req, res, next) => {
    if (!req.is("multipart/form-data")) {
        throw new HttpError(400, 'Invalid content type, expected multipart/form-data');
    }

    const { productName, description, price, stock, category } = req.body;
    const images = req.files.map(file => file.filename);

    if (!productName || !description || !price || !stock || !category || (imagesRequired && !images.length)) {
        throw new HttpError(400, imagesRequired
            ? 'All fields are required, including at least one image.'
            : 'All fields are required.');
    }
    // Written so that NaN, which PostgreSQL would accept as a price, is rejected
    if (!(Number(price) >= 0) || !(Number(stock) >= 0)) {
        throw new HttpError(400, 'Price and stock must be numbers of at least 0.');
    }

    req.product = {
        productName, description, price, stock,
        Categories: await findAllByName(Category, 'categoryName', category)
    };
    req.images = images;

    next();
});

module.exports = { verifyProductBody };

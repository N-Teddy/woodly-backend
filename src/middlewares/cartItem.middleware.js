const { HttpError } = require('./error.middleware');

const verifyQuantity = (req, res, next) => {
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
        throw new HttpError(400, 'Quantity must be a whole number from 1 to 100.');
    }

    req.body.quantity = quantity;
    next();
};

const verifyCartItemBody = (req, res, next) => {
    if (!req.body.productId) {
        throw new HttpError(400, 'Quantity and productId are required.');
    }

    next();
};

module.exports = { verifyQuantity, verifyCartItemBody }

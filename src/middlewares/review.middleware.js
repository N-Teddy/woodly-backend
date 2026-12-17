const { HttpError } = require('./error.middleware')

const verifyReviewBody = (req, res, next) => {
    const { rating, comment, productId } = req.body;

    if (!rating || !comment || !productId) {
        throw new HttpError(400, 'All fields are required.')
    }
    if (![1, 2, 3, 4, 5].includes(Number(rating))) {
        throw new HttpError(400, 'Rating must be a whole number from 1 to 5.')
    }

    next()
}

module.exports = { verifyReviewBody }

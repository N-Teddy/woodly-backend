
const verifyReviewBody = async (req, res, next) => {

    const { rating, comment, userId, productId } = req.body;

    if (!rating || !comment || !userId || !productId) {
        return res.status(400).json({
            error: true,
            message: 'All fields are required.'
        });
    }

    next()

}

module.exports = {verifyReviewBody}
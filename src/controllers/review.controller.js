const db = require('../../config/database')
const Review = require('../models/Review')
const authService = require('../services/auth.service')
const { HttpError } = require('../middlewares/error.middleware')

const addReview = async (req, res) => {
    const { rating, comment, productId } = req.body
    const { userId } = req.user

    const data = await db.getRepository(Review).save({
        rating: Number(rating),
        comment,
        productId: Number(productId),
        userId
    })
    res.status(201).json({ message: 'Review added successfully', data })
}

const getReviews = async (req, res) => {
    res.status(200).json(await db.getRepository(Review).find({ order: { reviewId: 'ASC' } }))
}

const sortReviews = async (req, res) => {
    res.status(200).json(await db.getRepository(Review).find({
        where: { productId: req.params.id },
        order: { reviewId: 'ASC' }
    }))
}

const deleteReview = async (req, res) => {
    const reviews = db.getRepository(Review)
    const review = await reviews.findOne({ where: { reviewId: req.params.id } })
    if (!review) {
        throw new HttpError(404, 'Review not found')
    }
    if (review.userId !== req.user.userId && !await authService.isAdmin(req.user.userId)) {
        throw new HttpError(403, 'You can only delete your own reviews.')
    }

    await reviews.delete({ reviewId: review.reviewId })
    res.status(200).json({ message: 'Review deleted successfully' })
}

module.exports = { addReview, getReviews, deleteReview, sortReviews }

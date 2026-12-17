const db = require('../../config/database')
const Review = require('../models/Review')

const addReview = async (req, res) => {

    try {
        const review = req.body
        const reviews = db.getRepository(Review)
        const { identifiers: [{ reviewId }] } = await reviews.insert(review)

        const fullReview = await reviews.findOne({
            where: { reviewId }
        })

        res.status(201).json({
            message: 'Review added successfully',
            data: fullReview
        })
    } catch (error) {
        console.log(error)
    }

}

const getReviews = async (req, res) => {

    try {
        const reviews = await db.getRepository(Review).find({ order: { reviewId: 'ASC' } })
        res.status(200).json(reviews)
    } catch (error) {
        console.log(error)
    }

}

const sortReviews = async (req, res) => {
    
    const {id} = req.params

    try {
        const reviews = await db.getRepository(Review).find({
            where: { productId: id },
            order: { reviewId: 'ASC' }
        })
         return res.status(200).json(reviews)
    } catch (error) {
        console.log(error)
    }
}

const deleteReview = async (req, res) => {
    
    const { id } = req.params
    
    try {
        const reviews = db.getRepository(Review)
        const review = await reviews.findOne({
            where: { reviewId: id }
        })

        if (!review) {
            return res.status(404).json({
                message: 'Review not found'
            })
        }

        await reviews.delete({ reviewId: review.reviewId })
        res.status(200).json({
            message: 'Review deleted successfully'
        })
    } catch (error) { 
        console.log(error)
    }
}

module.exports = { addReview, getReviews, deleteReview, sortReviews}
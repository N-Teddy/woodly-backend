const Review = require('../models/Review')

const addReview = async (req, res) => {

    try {
        const review = req.body
        const add = await new Review(review).save()

        const fullReview = await Review.findOne({
            where: { reviewId: add.reviewId}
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
        const reviews = await Review.findAll()
        res.status(200).json(reviews)
    } catch (error) {
        console.log(error)
    }

}

const sortReviews = async (req, res) => {
    
    const {id} = req.params

    try {
        const reviews = await Review.findAll({
            where: {productId: id}
        })
         return res.status(200).json(reviews)
    } catch (error) {
        console.log(error)
    }
}

const deleteReview = async (req, res) => {
    
    const { id } = req.params
    
    try {
        const review = await Review.findOne({
            where: { reviewId: id }
        })

        if (!review) {
            return res.status(404).json({
                message: 'Review not found'
            })
        }

        await review.destroy()
        res.status(200).json({
            message: 'Review deleted successfully'
        })
    } catch (error) { 
        console.log(error)
    }
}

module.exports = { addReview, getReviews, deleteReview, sortReviews}
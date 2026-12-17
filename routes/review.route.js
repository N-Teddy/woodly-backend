const { Router } = require('express');
const router = Router();

const reviewController = require('../src/controllers/review.controller')
const { verifyReviewBody } = require('../src/middlewares/review.middleware')
const { authenticate } = require('../src/middlewares/auth.middleware')
const { asyncHandler } = require('../src/middlewares/error.middleware')

router.post('/create', authenticate, verifyReviewBody, asyncHandler(reviewController.addReview))
router.get('/getAll', asyncHandler(reviewController.getReviews))
router.get('/getSome/:id(\\d{1,9})', asyncHandler(reviewController.sortReviews))
router.delete('/delete/:id(\\d{1,9})', authenticate, asyncHandler(reviewController.deleteReview))

module.exports = router;

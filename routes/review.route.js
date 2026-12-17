const { Router } = require('express');
const router = Router();

const reviewController = require('../src/controllers/review.controller')
const { verifyReviewBody } = require('../src/middlewares/review.middleware')

router.post('/create', verifyReviewBody, reviewController.addReview)
router.get('/getAll', reviewController.getReviews)
router.get('/getSome/:id(\\d{1,9})', reviewController.sortReviews)
router.delete('/delete/:id(\\d{1,9})', reviewController.deleteReview)

module.exports = router;


const { Router } = require('express');
const router = Router();

const orderController = require('../src/controllers/order.controller');
const { authenticate, requireAdmin } = require('../src/middlewares/auth.middleware');
const { asyncHandler } = require('../src/middlewares/error.middleware');

router.post('/', authenticate, asyncHandler(orderController.getOrder))
router.get('/getAll', requireAdmin, asyncHandler(orderController.fetchOrder))
router.delete('/delete/:id(\\d{1,9})', requireAdmin, asyncHandler(orderController.deleteOrder))

module.exports = router;

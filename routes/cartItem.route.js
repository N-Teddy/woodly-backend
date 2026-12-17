const { Router } = require('express');
const router = Router();

const cartItemController = require('../src/controllers/cartItem.controller')
const { verifyCartItemBody, verifyQuantity } = require('../src/middlewares/cartItem.middleware')
const { authenticate, requireAdmin } = require('../src/middlewares/auth.middleware')
const { asyncHandler } = require('../src/middlewares/error.middleware')

router.post('/create', authenticate, verifyCartItemBody, verifyQuantity, asyncHandler(cartItemController.addCartItem))
router.get('/getAll', requireAdmin, asyncHandler(cartItemController.getCartItem))
router.get('/getUserCart', authenticate, asyncHandler(cartItemController.getUserCartItems))
router.delete('/delete/:id(\\d{1,9})', authenticate, asyncHandler(cartItemController.deleteCartItem))
router.get('/getOne/:id(\\d{1,9})', authenticate, asyncHandler(cartItemController.sortCartItem))
router.put('/update/:id(\\d{1,9})', authenticate, verifyQuantity, asyncHandler(cartItemController.updateCartItem))

module.exports = router;

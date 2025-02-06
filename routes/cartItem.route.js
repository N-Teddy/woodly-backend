const { Router } = require('express');
const router = Router();

const cartItemController = require('../src/controllers/cartItem.controller')
const { verifyCartItemBody, authenticateToken, verifyUserCart } = require('../src/middlewares/cartItem.middleware')

router.post('/create', verifyCartItemBody, cartItemController.addCartItem)
router.get('/getAll', cartItemController.getCartItem)
router.get('/getUserCart', verifyUserCart, cartItemController.getUserCartItems) 
router.delete('/delete/:id', cartItemController.deleteCartItem)
router.get('/getOne/:id', cartItemController.sortCartItem)
router.put('/update/:id', authenticateToken, cartItemController.updateCartItem)


module.exports = router; 
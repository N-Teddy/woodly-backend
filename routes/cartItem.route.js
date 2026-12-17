const { Router } = require('express');
const router = Router();

const cartItemController = require('../src/controllers/cartItem.controller')
const { verifyCartItemBody, authenticateToken, verifyUserCart } = require('../src/middlewares/cartItem.middleware')

router.post('/create', verifyCartItemBody, cartItemController.addCartItem)
router.get('/getAll', cartItemController.getCartItem)
router.get('/getUserCart', verifyUserCart, cartItemController.getUserCartItems) 
router.delete('/delete/:id(\\d{1,9})', cartItemController.deleteCartItem)
router.get('/getOne/:id(\\d{1,9})', cartItemController.sortCartItem)
router.put('/update/:id(\\d{1,9})', authenticateToken, cartItemController.updateCartItem)


module.exports = router; 
const { Router } = require('express');
const router = Router();

const orderController = require('../src/controllers/order.controller');

router.post('/', orderController.getOrder)
router.get('/getAll', orderController.fetchOrder)
router.delete('/delete/:id', orderController.deleteOrder)

module.exports = router;
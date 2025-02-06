const { Router } = require('express');
const router = Router();

const productController = require('../src/controllers/product.controller');
const { verifyProductBody } = require('../src/middlewares/product.middleware');

const { uploadMultiple } = require('../src/middlewares/multer.middleware');

router.post('/create', uploadMultiple, verifyProductBody, productController.addProduct);
router.get('/getAll', productController.getProduct)
router.get('/getOne/:id', productController.getOneProduct)
router.delete('/delete/:id', productController.deleteOneProduct)
router.put('/update/:productId', uploadMultiple, verifyProductBody, productController.updateProduct);

module.exports = router;

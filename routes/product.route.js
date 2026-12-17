const { Router } = require('express');
const router = Router();

const productController = require('../src/controllers/product.controller');
const { verifyProductBody } = require('../src/middlewares/product.middleware');

const { uploadMultiple } = require('../src/middlewares/multer.middleware');

router.post('/create', uploadMultiple, verifyProductBody, productController.addProduct);
router.get('/getAll', productController.getProduct)
router.get('/getOne/:id(\\d{1,9})', productController.getOneProduct)
router.delete('/delete/:id(\\d{1,9})', productController.deleteOneProduct)
router.put('/update/:productId(\\d{1,9})', uploadMultiple, verifyProductBody, productController.updateProduct);

module.exports = router;

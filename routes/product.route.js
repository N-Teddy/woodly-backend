const { Router } = require('express');
const router = Router();

const productController = require('../src/controllers/product.controller');
const { verifyProductBody } = require('../src/middlewares/product.middleware');
const { requireAdmin } = require('../src/middlewares/auth.middleware');
const { uploadImages } = require('../src/middlewares/multer.middleware');
const { asyncHandler } = require('../src/middlewares/error.middleware');

router.post('/create', requireAdmin, uploadImages, verifyProductBody({ imagesRequired: true }), asyncHandler(productController.addProduct));
router.get('/getAll', asyncHandler(productController.getProduct))
router.get('/getOne/:id(\\d{1,9})', asyncHandler(productController.getOneProduct))
router.delete('/delete/:id(\\d{1,9})', requireAdmin, asyncHandler(productController.deleteOneProduct))
router.put('/update/:productId(\\d{1,9})', requireAdmin, uploadImages, verifyProductBody({ imagesRequired: false }), asyncHandler(productController.updateProduct));

module.exports = router;

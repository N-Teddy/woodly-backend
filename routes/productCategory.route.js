const { Router } = require('express');
const router = Router();

const productCategory = require('../src/controllers/productCategory.controller')
const { requireAdmin } = require('../src/middlewares/auth.middleware');
const { uploadCategoryImage } = require('../src/middlewares/multer.middleware');
const { asyncHandler } = require('../src/middlewares/error.middleware');

router.post('/addCategories', requireAdmin, uploadCategoryImage, asyncHandler(productCategory.addProductCategory));
router.get('/getAll', asyncHandler(productCategory.getAllCategories))
router.get('/getOne/:id(\\d{1,9})', asyncHandler(productCategory.getCategoryById))
router.put('/update/:id(\\d{1,9})', requireAdmin, uploadCategoryImage, asyncHandler(productCategory.updateCategory))
router.delete('/delete/:id(\\d{1,9})', requireAdmin, asyncHandler(productCategory.deleteCategory))

module.exports = router;

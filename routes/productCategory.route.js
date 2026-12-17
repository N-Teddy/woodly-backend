const { Router } = require('express');
const router = Router();
const multer = require('multer');
const path = require('path');

const productCategory = require('../src/controllers/productCategory.controller')
const { verifyProductCategoryBody } = require('../src/middlewares/productCategory.middleware')

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Folder where the images will be stored
    },
    filename: (req, file, cb) => {
        const timestamp = Date.now(); // Use a timestamp for unique file naming
        const extension = path.extname(file.originalname); // Get the file extension (e.g., .jpg, .png)

        const fileName = `${timestamp}${extension}`; // Name file with the timestamp and extension
        cb(null, fileName);
    },
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif/; // Allowed file types
        const mimetype = filetypes.test(file.mimetype); // Check MIME type
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase()); // Check file extension

        if (mimetype && extname) {
            return cb(null, true); // Accept the file
        }
        cb(new Error('Only image files are allowed!')); // Reject the file with an error message
    },
});

router.post('/addCategories', upload.single('categoryImage'), verifyProductCategoryBody, productCategory.addProductCategory);
router.get('/getAll', productCategory.getAllCategories)
router.get('/getOne/:id(\\d{1,9})', productCategory.getCategoryById)
router.put('/update/:id(\\d{1,9})', upload.single('categoryImage'), productCategory.updateCategory)
router.delete('/delete/:id(\\d{1,9})', productCategory.deleteCategory)

module.exports = router;
const { Router } = require('express');
const router = Router();

const blogController = require('../src/controllers/blog.controller');
const { verifyPostBody } = require('../src/middlewares/blog.middleware')

router.post('/create', verifyPostBody, blogController.addPost)
router.get('/getAll', blogController.getPost)
router.get('/getOne/:id(\\d{1,9})', blogController.getOnePost)
router.delete('/delete/:id(\\d{1,9})', blogController.deleteOneProduct)

module.exports= router
const express=require('express')
const ProductController = require('../controller/ProductController')
const { verifyAccessToken } = require('../middleware/auth')

const router=express.Router()
const ProductImage=require("../utils/fileUpload")


router.post('/products/create',verifyAccessToken,ProductImage.single('image'),ProductController.createProduct)
router.get('/products',verifyAccessToken,ProductController.getProduct)
router.delete('/products/delete/:id',verifyAccessToken,ProductController.deleteProduct)
router.get('/products/edit/:id',verifyAccessToken,ProductController.getProductById)
router.put('/products/update/:id',verifyAccessToken,ProductController.updateProduct)

router.get('/products/trash',verifyAccessToken,ProductController.trashProducts)
router.get('/products/recover/:id',verifyAccessToken,ProductController.recoverProduct)
router.delete('/products/permanent-delete/:id',verifyAccessToken,ProductController.permanentDeleteProduct)

module.exports=router
const express = require("express");
const router = express.Router();
const HomeController = require("../controller/homeController");

// const ProductController=require("../controller/ProductController")

router.get("/", HomeController.index);
router.get("/about", HomeController.about);
// router.get('/product', ProductController.renderProductPage)
module.exports = router;
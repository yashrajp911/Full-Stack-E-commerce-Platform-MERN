const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Get all products
router.get('/allproducts', productController.getAllProducts);

// Add a new product
router.post('/addproduct', productController.addProduct);

// Remove a product
router.post('/removeproduct', productController.removeProduct);

// Get new collections
router.get('/newcollections', productController.getNewCollections);

// Get popular products in women category
router.get('/popularinwomen', productController.getPopularInWomen);

module.exports = router;

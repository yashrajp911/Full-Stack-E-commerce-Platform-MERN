const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const fetchUser = require('../middleware/fetchUser');

// User routes (protected)
router.post('/placeorder', fetchUser, orderController.placeOrder);
router.get('/myorders', fetchUser, orderController.getMyOrders);
router.put('/order/:id/cancel', fetchUser, orderController.cancelOrder);
router.get('/order/:id/invoice', fetchUser, orderController.getInvoice);

// Admin routes 
router.get('/admin/orders', orderController.getAllOrders);
router.put('/admin/order/:id/status', orderController.updateOrderStatus);

module.exports = router;

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const userProfileController = require('../controllers/userProfileController');
const fetchUser = require('../middleware/fetchUser');
const rateLimit = require('express-rate-limit');

// Rate Limiter middleware
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: 'Too many login attempts from this IP, please try again after 15 minutes'
        });
    }
});


// Auth routes
router.post('/signup', loginLimiter, userController.signup);
router.post('/login', loginLimiter, userController.login);

// Cart routes (requires auth)  
router.post('/addtocart', fetchUser, userController.addToCart);
router.post('/removefromcart', fetchUser, userController.removeFromCart);
router.post('/getcart', fetchUser, userController.getCart);
router.post('/clearcart', fetchUser, userController.clearCart);

// Password reset routes
router.post('/request-password-reset', userController.requestPasswordReset);
router.post('/reset-password', userController.resetPassword);

// Profile routes (requires auth)
router.get('/profile', fetchUser, userProfileController.getUserProfile);
router.put('/profile', fetchUser, userProfileController.updateUserProfile);

// Shipping address CRUD routes (requires auth)
router.post('/address', fetchUser, userProfileController.addShippingAddress);
router.get('/address', fetchUser, userProfileController.getShippingAddresses);
router.put('/address/:addressId', fetchUser, userProfileController.updateShippingAddress);
router.delete('/address/:addressId', fetchUser, userProfileController.deleteShippingAddress);

module.exports = router;

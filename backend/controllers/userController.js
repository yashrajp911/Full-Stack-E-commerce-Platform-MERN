const Users = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendWelcomeEmail } = require('../utils/SendEmail');
const { sendPasswordResetEmail } = require('../utils/sendPasswordResetEmail');

// Signup user
const signup = async (req, res) => {
    try {
        let check = await Users.findOne({ email: req.body.email });
        if (check) {
            return res.status(400).json({ success: false, errors: "Existing User found with same email-id" });
        }

        let cart = {};
        for (let i = 0; i < 300; i++) {
            cart[i] = 0;
        }

        const hashedPassword = await bcrypt.hash(req.body.password, 10);

        const user = new Users({
            name: req.body.username,
            email: req.body.email,
            password: hashedPassword,
            cartData: cart,
        });

        await user.save();

        await sendWelcomeEmail(req.body.email, req.body.username);

        const data = {
            user: {
                id: user.id
            }
        };

        const token = jwt.sign(data, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ success: true, token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, errors: "Internal Server Error" });
    }
};

// Login user
const login = async (req, res) => {
    try {
        let user = await Users.findOne({ email: req.body.email });
        if (!user) {
            return res.json({ success: false, errors: "Wrong Email-id" });
        }

        const passCompare = await bcrypt.compare(req.body.password, user.password);
        if (!passCompare) {
            return res.json({ success: false, errors: "Wrong Password" });
        }

        const data = {
            user: {
                id: user.id
            }
        };

        const token = jwt.sign(data, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ success: true, token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, errors: "Internal Server Error" });
    }
};

// Add product to cart
const addToCart = async (req, res) => {
    try {
        console.log("Added", req.body.itemId);
        let userData = await Users.findOne({ _id: req.user.id });
        userData.cartData[req.body.itemId] += 1;
        await Users.findOneAndUpdate({ _id: req.user.id }, {
            cartData: userData.cartData,
            cartUpdatedAt: Date.now(),
            cartReminderSent: false,
        });
        res.json({ message: "Added" });
    } catch (error) {
        console.error(error);
        res.status(500).send("Error adding to cart");
    }
};

// Remove product from cart
const removeFromCart = async (req, res) => {
    try {
        console.log("removed", req.body.itemId);
        let userData = await Users.findOne({ _id: req.user.id });
        if (userData.cartData[req.body.itemId] > 0)
            userData.cartData[req.body.itemId] -= 1;
        await Users.findOneAndUpdate({ _id: req.user.id }, {
            cartData: userData.cartData,
            cartUpdatedAt: Date.now(),
            cartReminderSent: false,
        });
        res.json({ message: "removed" });
    } catch (error) {
        console.error(error);
        res.status(500).send("Error removing from cart");
    }
};

// Get cart data
const getCart = async (req, res) => {
    try {
        console.log("GetCart");
        let userData = await Users.findOne({ _id: req.user.id });
        res.json(userData.cartData);
    } catch (error) {
        console.error(error);
        res.status(500).send("Error fetching cart");
    }
};

// Clear cart data
const clearCart = async (req, res) => {
    try {
        const userData = await Users.findOne({ _id: req.user.id });
        if (!userData) {
            return res.status(404).json({ message: "User not found" });
        }

        for (const key in userData.cartData) {
            if (userData.cartData.hasOwnProperty(key)) {
                userData.cartData[key] = 0;
            }
        }

        userData.markModified('cartData');
        await userData.save();

        res.json({ message: "Cart cleared" });
    } catch (error) {
        console.error("Error clearing cart:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Password reset request
const requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await Users.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found with this email" });
        }

        // Generate a reset token and expiration time (e.g., 1 hour)
        const resetToken = crypto.randomBytes(20).toString('hex');
        const resetTokenExpiry = Date.now() + 3600000; // 1 hour from now

        // Save token and expiry on user
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = resetTokenExpiry;

        await user.save();

        // Send email with token link (you'll build sendPasswordResetEmail separately)
        await sendPasswordResetEmail(user.email, user.name, resetToken);

        res.json({ success: true, message: "Password reset email sent" });
    } catch (error) {
        console.error("Error in requestPasswordReset:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Reset Password function

const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        // Find user with matching token and still valid expiry
        const user = await Users.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid or expired token" });
        }

        // Hash the new password and save it
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;

        // Clear reset token and expiry
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        res.json({ success: true, message: "Password has been reset successfully" });
    } catch (error) {
        console.error("Error in resetPassword:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

module.exports = {
    signup,
    login,
    addToCart,
    removeFromCart,
    getCart,
    clearCart,
    requestPasswordReset,
    resetPassword,
};

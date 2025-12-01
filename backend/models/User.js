const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
    fullname: String,
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
    phoneNumber: String,
    isDefault: { type: Boolean, default: false }
});

const userSchema = new mongoose.Schema({
    name: {
        type: String,
    },
    email: {
        type: String,
        unique: true,
    },
    password: {
        type: String,
    },
    cartData: {
        type: Object,
    },
    shippingAddresses: [addressSchema],
    date: {
        type: Date,
        default: Date.now,
    },
    cartUpdatedAt: {
        type: Date,
        default: Date.now,
    },
    cartReminderSent: {
        type: Boolean,
        default: false,
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
});

module.exports = mongoose.model('User', userSchema);

const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    orderItems: [
        {
            productId: Number,
            name: String,
            price: Number,
            quantity: Number,
            image: String,
        }
    ],
    totalPrice: Number,
    isPaid: {
        type: Boolean,
        default: false,
    },
    orderStatus: {
        type: String,
        enum: ['Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
        default: 'Processing',
    },
    paidAt: Date,
    trackingNumber: {
        type: String,
    },
    shippingCarrier: {
        type: String,
    },
    estimatedDeliveryDate: {
        type: String,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
    shippingAddress: {
        fullname: String,
        addressLine1: String,
        addressLine2: String,
        city: String,
        state: String,
        postalCode: String,
        country: String,
        phoneNumber: String,
    },
});

module.exports = mongoose.model('Order', orderSchema);

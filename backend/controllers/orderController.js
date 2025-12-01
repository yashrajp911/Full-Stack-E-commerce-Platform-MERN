const Order = require('../models/Order'); // Assuming you have models separated
const Product = require('../models/Product');
const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');
const { sendOrderConfirmationEmail } = require('../utils/sendOrderConfirmationEmail');
const User = require('../models/User');
const { sendShippingConfirmationEmail } = require('../utils/sendShippingConfirmationEmail');
const { sendDeliveryConfirmationEmail } = require('../utils/sendDeliveryConfirmationEmail');
const { sendCancellationEmail } = require('../utils/sendCancellationEmail');

exports.placeOrder = async (req, res) => {
    try {
        const { orderItems, totalPrice, shippingAddress } = req.body;

        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ message: "No order items" });
        }

        // Fetch images for each product
        const updatedOrderItems = await Promise.all(orderItems.map(async (item) => {
            const product = await Product.findOne({ id: item.productId });
            return {
                ...item,
                image: product ? product.image : '',
            };
        }));

        const order = new Order({
            user: req.user.id,
            orderItems: updatedOrderItems,
            totalPrice,
            isPaid: true,
            paidAt: new Date(),
            shippingAddress,
        });

        await order.save();

        // Fetch user details here
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Now send email with user info
        await sendOrderConfirmationEmail(user.email, user.name, order);

        res.status(201).json({ message: "Order placed successfully", order });
    } catch (error) {
        console.error("Order placement error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id });
        res.json(orders);
    } catch (error) {
        console.error("Fetching orders error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

// controllers/orderController.js

exports.getAllOrders = async (req, res) => {
    try {
        const { page = 1, limit = 5, status, userId, sortBy = 'createdAt', order = 'desc' } = req.query;

        // Build filter object
        const filter = {};
        if (status) filter.orderStatus = status;
        if (userId) filter.user = userId;

        // Count total filtered orders
        const total = await Order.countDocuments(filter);

        // Find orders with pagination, sorting, and populate user info
        const orders = await Order.find(filter)
            .populate('user', 'name email')
            .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        res.json({
            orders,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit),
        });
    } catch (error) {
        console.error("Fetching all orders error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

exports.updateOrderStatus = async (req, res) => {
    const { status, trackingNumber, shippingCarrier, estimatedDeliveryDate } = req.body;

    try {
        const order = await Order.findById(req.params.id).populate('user');

        if (!order) return res.status(404).json({ message: "Order not found" });

        const previousStatus = order.orderStatus;
        order.orderStatus = status;
        order.updatedAt = Date.now();

        // 🆕 Only assign shipping details if status is 'Shipped'
        if (status === 'Shipped') {
            order.trackingNumber = trackingNumber;
            order.shippingCarrier = shippingCarrier;
            order.estimatedDeliveryDate = estimatedDeliveryDate;
        }

        await order.save(); // Save everything first

        // ✅ Now send the email if status just changed to 'Shipped'
        if (status === 'Shipped' && previousStatus !== 'Shipped') {
            await sendShippingConfirmationEmail(
                order.user.email,
                order.user.name,
                {
                    _id: order._id,
                    trackingNumber: order.trackingNumber,
                    shippingCarrier: order.shippingCarrier,
                    estimatedDelivery: order.estimatedDeliveryDate,
                }
            );
        }

        // Send delivery confirmation email on 'Delivered' status
        if (status === 'Delivered' && previousStatus !== 'Delivered') {
            await sendDeliveryConfirmationEmail(
                order.user.email,
                order.user.name,
                {
                    _id: order._id,
                }
            );
        }

        res.json({ message: "Order status updated", order });
    } catch (error) {
        console.error("Updating order status error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

exports.cancelOrder = async (req, res) => {
    try {
        const orderId = req.params.id;
        const userId = req.user.id;

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.user.toString() !== userId) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        if (['Delivered', 'Cancelled'].includes(order.orderStatus)) {
            return res.status(400).json({ message: 'Cannot cancel this order' });
        }

        order.orderStatus = 'Cancelled';
        await order.save();

        // Fetch user details for email
        const user = await User.findById(userId);

        // Send email confirmation
        await sendCancellationEmail(user.email, user.name, order, order.totalPrice);

        res.json({ message: 'Order cancelled successfully', order });
    } catch (error) {
        console.error('Cancel order error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};


exports.getInvoice = async (req, res) => {
    try {
        const orderId = req.params.id;
        const userId = req.user.id;

        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ message: 'Order not found' });
        if (order.user.toString() !== userId) return res.status(403).json({ message: 'Unauthorized' });

        const doc = new PDFDocument({ margin: 50, size: 'A4' });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=invoice_${orderId}.pdf`);

        doc.pipe(res);

        // ✅ Logo path based on your folder structure
        const logoPath = path.join(__dirname, '..', 'assets', 'logo.png');
        if (fs.existsSync(logoPath)) {
            doc.image(logoPath, 50, 45, { width: 100 });
        }

        doc.fontSize(20).fillColor('#333').text('INVOICE', 50, 160);
        doc.moveTo(50, 185).lineTo(550, 185).stroke();

        // Company Info (customize to your branding)
        doc.fontSize(10).fillColor('#666')
            .text('Your Company Name', 50, 200)
            .text('123 Business Street', 50, 215)
            .text('City, Country', 50, 230)
            .text('Phone: +91-9876543210', 50, 245);

        // Shipping Info
        doc.fillColor('#000').fontSize(12).text('Bill To:', 350, 200)
            .fontSize(10).fillColor('#444')
            .text(order.shippingAddress.fullname, 350, 215)
            .text(order.shippingAddress.addressLine1, 350, 230)
            .text(order.shippingAddress.addressLine2 || '', 350, 245)
            .text(`${order.shippingAddress.city}, ${order.shippingAddress.state}`, 350, 260)
            .text(order.shippingAddress.postalCode, 350, 275)
            .text(order.shippingAddress.country, 350, 290)
            .text(`Phone: ${order.shippingAddress.phoneNumber}`, 350, 305);

        // Invoice Meta
        doc.fontSize(10).fillColor('#000')
            .text(`Invoice ID: ${order._id}`, 50, 300)
            .text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 50, 315)
            .text(`Status: ${order.orderStatus}`, 50, 330)
            .text(`Payment: ${order.isPaid ? 'Paid' : 'Unpaid'}`, 50, 345);

        // Table Header
        const tableTop = 370;
        doc.fontSize(12).fillColor('#000')
            .text('Item', 50, tableTop)
            .text('Qty', 280, tableTop, { width: 90, align: 'right' })
            .text('Price', 370, tableTop, { width: 90, align: 'right' })
            .text('Total', 460, tableTop, { width: 90, align: 'right' });

        doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

        // Table Rows
        let yPosition = tableTop + 30;
        order.orderItems.forEach(item => {
            doc.fontSize(10).fillColor('#333')
                .text(item.name, 50, yPosition)
                .text(item.quantity.toString(), 280, yPosition, { width: 90, align: 'right' })
                .text(`$${item.price.toFixed(2)}`, 370, yPosition, { width: 90, align: 'right' })
                .text(`$${(item.price * item.quantity).toFixed(2)}`, 460, yPosition, { width: 90, align: 'right' });
            yPosition += 20;
        });

        // Total
        doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke();
        yPosition += 10;

        doc.fontSize(12).fillColor('#000')
            .text('Total:', 370, yPosition, { width: 90, align: 'right' })
            .text(`$${order.totalPrice.toFixed(2)}`, 460, yPosition, { width: 90, align: 'right' });

        // Footer
        doc.fontSize(10).fillColor('#888')
            .text('Thank you for shopping with us!', 50, 720, { align: 'center', width: 500 });

        doc.end();
    } catch (error) {
        console.error('Invoice generation failed:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
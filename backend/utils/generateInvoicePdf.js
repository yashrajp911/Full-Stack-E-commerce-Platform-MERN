const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateInvoicePdf = async (order, userName) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
            const pdfData = Buffer.concat(buffers);
            resolve(pdfData.toString('base64')); // Return base64 for SendGrid
        });

        // ✅ Load Logo if exists
        const logoPath = path.join(__dirname, '..', 'assets', 'logo.png');
        if (fs.existsSync(logoPath)) {
            doc.image(logoPath, 50, 45, { width: 100 });
        }

        // Header
        doc.fontSize(20).fillColor('#333').text('INVOICE', 50, 160);
        doc.moveTo(50, 185).lineTo(550, 185).stroke();

        // Company Info
        doc.fontSize(10).fillColor('#666')
            .text('Velouré', 50, 200)
            .text('123 Fashion Street', 50, 215)
            .text('Mumbai, India', 50, 230)
            .text('Phone: +91-9876543210', 50, 245);

        // Shipping Info
        const addr = order.shippingAddress;
        doc.fillColor('#000').fontSize(12).text('Bill To:', 350, 200)
            .fontSize(10).fillColor('#444')
            .text(addr.fullname, 350, 215)
            .text(addr.addressLine1, 350, 230)
            .text(addr.addressLine2 || '', 350, 245)
            .text(`${addr.city}, ${addr.state}`, 350, 260)
            .text(addr.postalCode, 350, 275)
            .text(addr.country, 350, 290)
            .text(`Phone: ${addr.phoneNumber}`, 350, 305);

        // Invoice Metadata
        doc.fontSize(10).fillColor('#000')
            .text(`Invoice ID: ${order._id}`, 50, 300)
            .text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, 50, 315)
            .text(`Status: ${order.orderStatus}`, 50, 330)
            .text(`Payment: ${order.isPaid ? 'Paid' : 'Unpaid'}`, 50, 345);

        // Table Headers
        const tableTop = 370;
        doc.fontSize(12).fillColor('#000')
            .text('Item', 50, tableTop)
            .text('Qty', 280, tableTop, { width: 90, align: 'right' })
            .text('Price', 370, tableTop, { width: 90, align: 'right' })
            .text('Total', 460, tableTop, { width: 90, align: 'right' });

        doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

        // Order items
        let y = tableTop + 30;
        order.orderItems.forEach(item => {
            doc.fontSize(10).fillColor('#333')
                .text(item.name, 50, y)
                .text(item.quantity.toString(), 280, y, { width: 90, align: 'right' })
                .text(`$${item.price.toFixed(2)}`, 370, y, { width: 90, align: 'right' })
                .text(`$${(item.price * item.quantity).toFixed(2)}`, 460, y, { width: 90, align: 'right' });
            y += 20;
        });

        // Total
        doc.moveTo(50, y).lineTo(550, y).stroke();
        y += 10;

        doc.fontSize(12).fillColor('#000')
            .text('Total:', 370, y, { width: 90, align: 'right' })
            .text(`$${order.totalPrice.toFixed(2)}`, 460, y, { width: 90, align: 'right' });

        // Footer
        doc.fontSize(10).fillColor('#888')
            .text('Thank you for shopping with Velouré!', 50, 720, { align: 'center', width: 500 });

        doc.end();
    });
};

module.exports = generateInvoicePdf;

const sgMail = require('@sendgrid/mail');
require('dotenv').config();
const generateInvoicePdf = require('./generateInvoicePdf');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendOrderConfirmationEmail = async (toEmail, userName, orderDetails) => {
    try {
        const invoicePdf = await generateInvoicePdf(orderDetails, userName);

        const msg = {
            to: toEmail,
            from: {
                name: 'Velouré',
                email: process.env.SENDER_EMAIL,  // your verified sender email
            },
            subject: `Your Invoice - Order #${orderDetails._id}`,
            html: `
            <div style="font-family: Arial, sans-serif; background-color: #f4f4f7; padding: 20px;">
              <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 10px; padding: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <h2 style="color: #333;">Hi ${userName},</h2>
                <p style="font-size: 16px; color: #555;">
                  Your order <strong>#${orderDetails._id}</strong> has been successfully placed.
                </p>
                <p style="font-size: 16px; color: #555;">
                  Please find your invoice attached to this email.
                </p>
                <p style="font-size: 16px; color: #555;">
                  We will notify you as soon as your order ships with tracking details.
                </p>
                <a href="http://localhost:3000/order-history" style="display: inline-block; margin-top: 20px; padding: 12px 20px; background-color: #6C63FF; color: white; text-decoration: none; border-radius: 5px;">
                  View Your Order
                </a>
                <p style="font-size: 14px; color: #999; margin-top: 30px;">
                  Thanks for shopping with <strong>Velouré</strong>!
                </p>
              </div>
            </div>
            `,
            attachments: [
                {
                    content: invoicePdf,
                    filename: `invoice-${orderDetails._id}.pdf`,
                    type: 'application/pdf',
                    disposition: 'attachment',
                }
            ],
        };

        await sgMail.send(msg);
        console.log('✅ Invoice email (with PDF) sent to', toEmail);
    } catch (error) {
        console.error('❌ Failed to send invoice email:', error.response?.body || error.message);
    }
};

module.exports = { sendOrderConfirmationEmail };

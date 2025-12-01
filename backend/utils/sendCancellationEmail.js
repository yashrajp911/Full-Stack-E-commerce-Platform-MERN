const sgMail = require('@sendgrid/mail');
require('dotenv').config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendCancellationEmail = async (toEmail, userName, orderDetails, refundAmount) => {
    const msg = {
        to: toEmail,
        from: {
            name: 'Velouré',
            email: process.env.SENDER_EMAIL,
        },
        subject: `Order #${orderDetails._id} Cancelled – Refund Issued`,
        html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Order Cancelled</title>
        </head>
        <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 30px;">
          <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 8px; box-shadow: 0 0 8px rgba(0,0,0,0.1); padding: 30px;">
            <h2 style="color: #333;">Hi ${userName},</h2>
            <p style="font-size: 16px; color: #555;">
              Your order <strong>#${orderDetails._id}</strong> has been <span style="color: #d9534f;"><strong>successfully cancelled</strong></span>.
            </p>
            <p style="font-size: 16px; color: #555;">
              <strong>Refund Amount:</strong> <span style="color: #28a745;">$${refundAmount.toFixed(2)}</span>
            </p>
            <p style="font-size: 16px; color: #555;">
              The refund has been initiated and should reflect in your account within <strong>5–7 business days</strong>.
            </p>
            <p style="font-size: 16px; color: #555;">
              If you have any questions, feel free to <a href="https://veloure.com/contact" style="color: #6C63FF;">contact our support team</a>.
            </p>
            <p style="font-size: 16px; color: #555;">
              We're sorry things didn’t work out this time — we hope to see you again soon.
            </p>
            <p style="font-size: 16px; color: #999; margin-top: 30px;">
              Thanks,<br>
              <strong>Velouré Team</strong>
            </p>
          </div>
        </body>
      </html>
    `,
    };

    try {
        await sgMail.send(msg);
        console.log('✅ Cancellation/refund email sent to', toEmail);
    } catch (error) {
        console.error('❌ Failed to send cancellation/refund email:', error.response?.body || error.message);
    }
};

module.exports = { sendCancellationEmail };

const sgMail = require('@sendgrid/mail');
require('dotenv').config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendDeliveryConfirmationEmail = async (toEmail, userName, orderDetails) => {
    const msg = {
        to: toEmail,
        from: {
            name: 'Velouré',
            email: process.env.SENDER_EMAIL, // your verified sender email
        },
        subject: `Your order #${orderDetails._id} has been delivered!`,
        html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <title>Order Delivered</title>
          </head>
          <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
            <div style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); padding: 30px;">
              <h2 style="color: #6C63FF;">Hi ${userName},</h2>
              <p style="font-size: 16px; color: #333;">
                Good news! Your order <strong>#${orderDetails._id}</strong> has been successfully delivered. 🎉
              </p>
              <p style="font-size: 16px; color: #333;">We hope you enjoy your purchase!</p>
              <p style="font-size: 16px; color: #333;">
                If you have any questions or need help, feel free to <a href="mailto:support@veloure.com" style="color: #6C63FF;">contact us</a>.
              </p>
              <p style="font-size: 14px; color: #999; margin-top: 30px;">Thank you for shopping with <strong>Velouré</strong>!</p>
            </div>
          </body>
        </html>
      `,
    };

    try {
        await sgMail.send(msg);
        console.log('✅ Delivery confirmation email sent to', toEmail);
    } catch (error) {
        console.error('❌ Failed to send delivery confirmation email:', error.response?.body || error.message);
    }
};

module.exports = { sendDeliveryConfirmationEmail };

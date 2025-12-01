const sgMail = require('@sendgrid/mail');
require('dotenv').config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendShippingConfirmationEmail = async (toEmail, userName, orderDetails) => {
  const { _id, trackingNumber, shippingCarrier, estimatedDelivery } = orderDetails;

  const msg = {
    to: toEmail,
    from: {
      name: 'Velouré',
      email: process.env.SENDER_EMAIL,
    },
    subject: `Your Order #${_id} Has Shipped!`,
    html: `
          <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
            <div style="max-width: 600px; margin: auto; background: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
              <h2 style="color: #333;">Hi ${userName},</h2>
              <p style="font-size: 16px; color: #555;">
                Good news! Your order <strong>#${_id}</strong> has shipped 🎉
              </p>
              <p style="font-size: 16px; color: #555;">
                <strong>Carrier:</strong> ${shippingCarrier}
              </p>
              <p style="font-size: 16px; color: #555;">
                <strong>Tracking Number:</strong> 
                <a href="https://track.aftership.com/${shippingCarrier}/${trackingNumber}" target="_blank" style="color: #6C63FF; text-decoration: none;">
                  ${trackingNumber}
                </a>
              </p>
              ${estimatedDelivery ? `<p style="font-size: 16px; color: #555;"><strong>Estimated Delivery:</strong> ${estimatedDelivery}</p>` : ''}
              <p style="font-size: 16px; color: #555; margin-top: 30px;">
                Thanks for shopping with <strong>Velouré</strong>! Let us know if you need anything.
              </p>
              <p style="font-size: 14px; color: #999;">
                If you have any questions, feel free to reply to this email.
              </p>
            </div>
          </div>
        `,
  };

  try {
    await sgMail.send(msg);
    console.log('✅ Shipping confirmation email sent to', toEmail);
  } catch (error) {
    console.error('❌ Failed to send shipping email:', error.response?.body || error.message);
  }
};

module.exports = { sendShippingConfirmationEmail };

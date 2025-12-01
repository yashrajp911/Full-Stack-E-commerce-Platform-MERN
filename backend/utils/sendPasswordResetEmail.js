const sgMail = require('@sendgrid/mail');
require('dotenv').config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendPasswordResetEmail = async (toEmail, userName, resetToken) => {
    try {
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        const msg = {
            to: toEmail,
            from: {
                name: 'Velouré',
                email: process.env.SENDER_EMAIL,
            },
            subject: '🔐 Password Reset Request',
            html: `
      <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 30px;">
        <div style="max-width: 600px; margin: auto; background: #fff; padding: 40px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <h2 style="color: #6C63FF;">Hi ${userName},</h2>
          <p style="font-size: 16px; color: #333;">
            We received a request to reset your password for your <strong>Velouré</strong> account.
          </p>
          <p style="font-size: 16px; color: #333;">
            Click the button below to reset it. This link will expire in 1 hour:
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #6C63FF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">
              Reset Password
            </a>
          </div>
          <p style="font-size: 14px; color: #999;">
            If you didn’t request a password reset, you can safely ignore this email.
          </p>
          <p style="font-size: 16px; color: #333; margin-top: 40px;">
            Thanks,<br/>The Velouré Team
          </p>
        </div>
      </div>
      `,
        };

        await sgMail.send(msg);
        console.log(`✅ Password reset email sent to ${toEmail}`);
    } catch (error) {
        console.error('❌ Error sending password reset email:', error.response?.body || error.message);
        throw error;
    }
};

module.exports = { sendPasswordResetEmail };

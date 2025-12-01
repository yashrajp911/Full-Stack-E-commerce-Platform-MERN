const sgMail = require('@sendgrid/mail');
require('dotenv').config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendWelcomeEmail = async (toEmail, userName) => {
    const msg = {
        to: toEmail,
        from: {
            name: 'Velouré',
            email: 'veloure77@gmail.com', // verified sender
        },
        subject: '🎉 Welcome to Velouré!',
        html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Welcome to Velouré</title>
      </head>
      <body style="margin:0; padding:0; background:#f4f4f7; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <table role="presentation" style="width:100%; max-width:600px; margin:auto; background:#ffffff; border-radius:8px; box-shadow:0 4px 15px rgba(0,0,0,0.1); padding:30px;">
          <tr>
            <td style="text-align:center; padding-bottom: 20px;">
              <h1 style="color:#6C63FF; margin:0;">Welcome to Velouré, ${userName}! 👋</h1>
            </td>
          </tr>
          <tr>
            <td style="color:#333333; font-size:16px; line-height:1.5; padding-bottom:20px;">
              <p>Thanks for signing up. We’re thrilled to have you on board!</p>
              <p>Velouré is your new favorite place to discover premium products designed just for you.</p>
            </td>
          </tr>
          <tr>
            <td style="text-align:center; padding-bottom:30px;">
              <a href="http://localhost:3000" style="background:#6C63FF; color:#fff; text-decoration:none; padding:14px 28px; border-radius:5px; font-weight:bold; display:inline-block;">
                Start Shopping Now
              </a>
            </td>
          </tr>
          <tr>
            <td style="color:#999999; font-size:14px; text-align:center; border-top:1px solid #eaeaea; padding-top:20px;">
              <p>If you have any questions, just reply to this email—we’re here to help!</p>
              <p>Cheers,<br />The Velouré Team</p>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
    };

    try {
        await sgMail.send(msg);
        console.log('✅ Welcome email sent to', toEmail);
    } catch (error) {
        console.error('❌ Failed to send welcome email:', error.response?.body || error.message);
    }
};

module.exports = { sendWelcomeEmail };

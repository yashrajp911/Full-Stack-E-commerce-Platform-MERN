const sgMail = require('@sendgrid/mail');
require('dotenv').config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const FRONTEND_URL = 'http://localhost:3000'; // Update to your production URL if needed

const sendAbandonedCartEmail = async (toEmail, userName, cartItems) => {
  // Build HTML rows for each cart item, now with images
  const itemsHtml = cartItems.map(item => `
    <tr>
      <td style="padding: 12px 0; border-bottom: 1px solid #eee; display: flex; align-items: center;">
        <img src="${item.image}" alt="${item.name}" width="60" height="60" style="margin-right: 12px; border-radius: 8px; object-fit: cover;" />
        <span><strong>${item.name}</strong> &times; ${item.qty}</span>
      </td>
      <td style="padding: 12px 0; border-bottom: 1px solid #eee; text-align: right;">
        $${(item.price * item.qty).toFixed(2)}
      </td>
    </tr>
  `).join('');

  const msg = {
    to: toEmail,
    from: {
      name: 'Velouré',
      email: 'veloure77@gmail.com',
    },
    subject: '🛒 You left something in your cart!',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f4f4f7;
            margin: 0; padding: 20px;
            color: #333;
          }
          .container {
            max-width: 600px;
            background: #fff;
            margin: auto;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
          }
          h2 {
            color: #6C63FF;
            margin-bottom: 10px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            margin-bottom: 25px;
          }
          th {
            text-align: left;
            padding-bottom: 8px;
            border-bottom: 2px solid #6C63FF;
            color: #6C63FF;
            font-weight: 600;
          }
          td {
            font-size: 16px;
          }
          .btn {
            display: inline-block;
            background-color: #6C63FF;
            color: #fff !important;
            text-decoration: none;
            padding: 14px 28px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 18px;
            transition: background-color 0.3s ease;
          }
          .btn:hover {
            background-color: #5750d4;
          }
          p {
            font-size: 16px;
            line-height: 1.5;
          }
          .footer {
            margin-top: 40px;
            font-size: 14px;
            color: #999;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h2>Hi ${userName || 'there'},</h2>
          <p>Looks like you left some items in your cart:</p>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th style="text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
          <a href="${FRONTEND_URL}/cart" class="btn">Return to Cart</a>
          <p>Complete your purchase before your favorite items run out!</p>
          <p>— The Velouré Team 💜</p>
          <div class="footer">
            <p>If you have any questions, just reply to this email — we’re here to help!</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await sgMail.send(msg);
    console.log(`✅ Abandoned cart email sent to ${toEmail}`);
  } catch (error) {
    console.error(`❌ Failed to send abandoned cart email:`, error.response?.body || error.message);
  }
};

module.exports = { sendAbandonedCartEmail };

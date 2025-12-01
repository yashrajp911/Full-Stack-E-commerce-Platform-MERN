const cron = require('node-cron');
const Users = require('../models/User');
const Products = require('../models/Product');
const { sendAbandonedCartEmail } = require('../utils/sendAbandonedCartEmail');

// 🕒 Run every hour
cron.schedule('0 * * * *', async () => {
    console.log('🔍 Running abandoned cart check...');

    const SIX_HOURS_AGO = new Date(Date.now() - 6 * 60 * 60 * 1000);

    try {
        const users = await Users.find({
            cartUpdatedAt: { $lt: SIX_HOURS_AGO },
            cartReminderSent: false,
        });

        for (const user of users) {
            const cart = user.cartData || {};
            const productIds = Object.keys(cart).filter(id => cart[id] > 0);

            if (productIds.length === 0) continue;

            const products = await Products.find({ id: { $in: productIds.map(Number) } });

            const cartItems = products.map(product => ({
                name: product.name,
                price: product.new_price,
                qty: cart[product.id] || 0,
                image: product.image
            }));

            try {
                await sendAbandonedCartEmail(user.email, user.name, cartItems);

                // Update user to avoid duplicate reminders
                await Users.findByIdAndUpdate(user._id, {
                    cartReminderSent: true,
                });

                console.log(`📨 Reminder sent to: ${user.email}`);
            } catch (emailErr) {
                console.error(`❌ Error sending to ${user.email}:`, emailErr.message);
            }
        }
    } catch (err) {
        console.error('🚨 Abandoned cart cron failed:', err.message);
    }
});

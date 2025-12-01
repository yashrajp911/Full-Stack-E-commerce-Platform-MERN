// Checkout.jsx
import React, { useEffect, useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import './CSS/Checkout.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CheckoutForm = ({ clientSecret }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (!stripe || !elements) {
            setLoading(false);
            return;
        }

        const result = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: elements.getElement(CardElement),
            },
        });

        if (result.error) {
            alert(result.error.message);
            setLoading(false);
            return;
        }

        if (result.paymentIntent.status === 'succeeded') {
            setSuccess(true);
            setLoading(false);

            // Delay redirect by 2.5 seconds
            setTimeout(() => {
                navigate('/placeorder');
            }, 2500);

            return;
        }

        setLoading(false);
    };

    return success ? (
        <div className="checkout-success">
            <h2>✅ Payment Successful!</h2>
            <p>Redirecting to order confirmation...</p>
        </div>
    ) : (
        <div className="checkout-form-container">
            <h2>Checkout</h2>
            <hr />
            <form onSubmit={handleSubmit}>
                <label className="form-label">Card Details</label>
                <CardElement className="card-element" />
                <hr />
                <button disabled={!stripe || loading} type="submit">
                    {loading ? 'Processing...' : 'Pay Now'}
                </button>
            </form>
        </div>
    );
};

export const Checkout = () => {
    const [clientSecret, setClientSecret] = useState('');

    useEffect(() => {
        const fetchClientSecret = async () => {
            try {
                const token = localStorage.getItem("auth-token");
                if (!token) return;

                // Fetch cart & products
                const [cartRes, productsRes] = await Promise.all([
                    axios.post("http://localhost:4000/api/users/getcart", {}, {
                        headers: { 'auth-token': token }
                    }),
                    axios.get("http://localhost:4000/api/products/allproducts")
                ]);

                const cart = cartRes.data;
                const allProducts = productsRes.data;

                let total = 0;
                for (const id in cart) {
                    const qty = cart[id];
                    if (qty > 0) {
                        const prod = allProducts.find(p => p.id === parseInt(id));
                        if (prod) total += prod.new_price * qty;
                    }
                }

                // Create Stripe Payment Intent
                const res = await axios.post("http://localhost:4000/api/payment/create-payment-intent", {
                    amount: total * 100 // Stripe expects amount in cents
                }, {
                    headers: { 'auth-token': token }
                });

                setClientSecret(res.data.clientSecret);
            } catch (error) {
                console.error("Error fetching client secret:", error);
            }
        };

        fetchClientSecret();
    }, []);

    return clientSecret ? (
        <>
            <CheckoutForm clientSecret={clientSecret} />
            <hr className='checkoutend' />
        </>
    ) : (
        <div className="checkout-loading">
            <p>Loading checkout...</p>
        </div>
    );
};

export default Checkout;

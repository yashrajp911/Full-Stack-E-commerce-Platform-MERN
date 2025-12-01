// src/Pages/Payment.jsx
import React, { useState, useEffect } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';

const Payment = () => {
    const stripe = useStripe();
    const elements = useElements();
    const [clientSecret, setClientSecret] = useState('');
    const [loading, setLoading] = useState(false);  // Loading state for submission
    const [errorMessage, setErrorMessage] = useState('');  // To display errors

    const amount = 5000; // 5000 paise = ₹50 or $50 cents (depending on currency setup)

    useEffect(() => {
        // Create PaymentIntent as soon as component loads
        fetch('http://localhost:4000/api/payment/create-payment-intent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount }),
        })
            .then((res) => res.json())
            .then((data) => {
                setClientSecret(data.clientSecret);
            })
            .catch(() => {
                setErrorMessage('Failed to initialize payment.');
            });
    }, [amount]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        if (!stripe || !elements) return;

        setLoading(true);

        const cardElement = elements.getElement(CardElement);

        const result = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: cardElement,
            },
        });

        setLoading(false);

        if (result.error) {
            setErrorMessage(result.error.message);
        } else {
            if (result.paymentIntent.status === 'succeeded') {
                alert('Payment successful!');
                // Optionally redirect or clear cart here
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ maxWidth: 400, margin: 'auto' }}>
            <CardElement options={{ hidePostalCode: true }} />
            <button type="submit" disabled={!stripe || loading || !clientSecret} style={{ marginTop: '1rem' }}>
                {loading ? 'Processing...' : 'Pay'}
            </button>
            {errorMessage && <div style={{ color: 'red', marginTop: '1rem' }}>{errorMessage}</div>}
        </form>
    );
};

export default Payment;

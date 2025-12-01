import React, { useState } from 'react';
import './CSS/ForgotPassword.css'

function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        setError(null);

        try {
            const res = await fetch('http://localhost:4000/api/users/request-password-reset', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (res.ok) {
                setMessage(data.message || 'Password reset email sent. Please check your inbox.');
            } else {
                setError(data.error || 'Failed to send reset email.');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        }
    };

    return (
        <div className='forgot-password-container'>
            <h2>Forgot Password</h2>
            <form onSubmit={handleSubmit}>
                <label>
                    Enter your email:
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                    />
                </label>
                <button type="submit">Send Reset Email</button>
            </form>
            {message && <p style={{ color: 'green' }}>{message}</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}
        </div>
    );
}

export default ForgotPassword;

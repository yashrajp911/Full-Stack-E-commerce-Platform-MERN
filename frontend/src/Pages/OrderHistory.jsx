import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom'; // ✅ NEW
import './CSS/OrderHistory.css';

// API function to get user orders
const getUserOrders = async (token) => {
    return await axios.get('http://localhost:4000/api/orders/myorders', {
        headers: {
            'auth-token': token
        }
    });
};

// Helper to get status CSS class
const getStatusClass = (status) => {
    switch (status.toLowerCase()) {
        case 'processing':
            return 'status-processing';
        case 'shipped':
            return 'status-shipped';
        case 'out for delivery':
            return 'status-out-for-delivery';
        case 'delivered':
            return 'status-delivered';
        case 'cancelled':
            return 'status-cancelled';
        default:
            return '';
    }
};

// Component to display each order
const OrderCard = ({ order, onCancel }) => {
    const canCancel = ['Processing', 'Shipped', 'Out for Delivery'].includes(order.orderStatus);

    const downloadInvoice = async () => {
        try {
            const token = localStorage.getItem('auth-token');
            if (!token) {
                alert('Please login first.');
                return;
            }

            const response = await axios.get(
                `http://localhost:4000/api/orders/order/${order._id}/invoice`,
                {
                    responseType: 'blob',
                    headers: { 'auth-token': token }
                }
            );

            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice_${order._id}.pdf`);
            document.body.appendChild(link);
            link.click();

            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Failed to download invoice:', error);
            alert('Failed to download invoice. Please try again.');
        }
    };

    return (
        <div className="order-card">
            <div className="order-header">
                <div className="order-id">Order ID: {order._id}</div>
                <div className="order-status-and-date">
                    <span className={`order-status ${getStatusClass(order.orderStatus)}`}>
                        {order.orderStatus}
                    </span>
                    <span className="order-date">{new Date(order.createdAt).toLocaleString()}</span>
                </div>
            </div>
            <div className="order-total">Total Price: ${order.totalPrice}</div>
            <div className="order-items">
                {order.orderItems.map((item, index) => (
                    <Link
                        to={`/product/${item.productId}`}
                        className="order-item-link"
                        key={index}
                    >
                        <div className="order-item">
                            <img
                                src={item.image || 'https://via.placeholder.com/50'}
                                alt={item.name}
                                className="order-item-image"
                            />
                            <div className="order-item-name">{item.name}</div>
                            <div className="order-item-qty">× {item.quantity}</div>
                            <div className="order-item-price">${item.price * item.quantity}</div>
                        </div>
                    </Link>
                ))}
            </div>

            {canCancel && (
                <button
                    className="cancel-order-button"
                    onClick={() => onCancel(order._id)}
                >
                    Cancel Order
                </button>
            )}

            <button
                className="download-invoice-button"
                onClick={downloadInvoice}
                style={{
                    color: 'white',
                    border: 'none',
                    padding: '8px 12px',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    marginTop: '10px',
                    fontWeight: '600',
                    marginLeft: canCancel ? '10px' : '0',
                }}
            >
                Download Invoice
            </button>
        </div>
    );
};

// Main OrderHistory component
const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = localStorage.getItem("auth-token");
                if (!token) {
                    console.error("No token found.");
                    setOrders([]);
                    return;
                }
                const response = await getUserOrders(token);
                setOrders(response.data);
            } catch (err) {
                console.error("Failed to fetch orders:", err);
                setOrders([]);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const cancelOrder = async (orderId) => {
        try {
            const token = localStorage.getItem('auth-token');
            if (!token) {
                alert('Please login to cancel orders.');
                return;
            }
            await axios.put(`http://localhost:4000/api/orders/order/${orderId}/cancel`, {}, {
                headers: { 'auth-token': token }
            });
            setOrders((prev) =>
                prev.map((order) =>
                    order._id === orderId ? { ...order, orderStatus: 'Cancelled' } : order
                )
            );
            alert('Order cancelled successfully');
        } catch (err) {
            console.error('Cancel order error:', err);
            alert(err.response?.data?.message || 'Failed to cancel order');
        }
    };

    if (loading) return <div className="order-history-wrapper">Loading...</div>;
    if (orders.length === 0) return <div className="order-history-wrapper">No orders yet</div>;

    return (
        <div className="order-history-wrapper">
            <h2>Your Orders</h2>
            {orders.map((order) => (
                <OrderCard key={order._id} order={order} onCancel={cancelOrder} />
            ))}
        </div>
    );
};

export default OrderHistory;

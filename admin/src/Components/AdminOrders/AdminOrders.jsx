import React, { useEffect, useState } from 'react';
import './AdminOrders.css';

const STATUS_OPTIONS = [
    'Processing',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
];

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [limit, setLimit] = useState(5);
    const [statusFilter, setStatusFilter] = useState('');
    const [userFilter, setUserFilter] = useState('');
    const [sortBy, setSortBy] = useState('createdAt');
    const [order, setOrder] = useState('desc');

    // State to store shipping info inputs per order
    const [shippingInfo, setShippingInfo] = useState({});

    // Fetch orders from backend API
    const fetchOrders = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page,
                limit,
                sortBy,
                order,
            });
            if (statusFilter) params.append('status', statusFilter);
            if (userFilter) params.append('userId', userFilter);

            const res = await fetch(
                `http://localhost:4000/api/orders/admin/orders?${params.toString()}`
            );
            const data = await res.json();

            if (res.ok) {
                setOrders(data.orders || []);
                setPages(data.pages || 1);
            } else {
                console.error('Failed to fetch orders:', data.message || data);
                setOrders([]);
                setPages(1);
            }
        } catch (error) {
            console.error('Fetch error:', error);
            setOrders([]);
            setPages(1);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, limit, statusFilter, userFilter, sortBy, order]);

    // Update order status API call
    const handleStatusChange = async (orderId, newStatus, extraShippingInfo = {}) => {
        try {
            const payload = {
                status: newStatus,
                ...extraShippingInfo,
            };

            const res = await fetch(
                `http://localhost:4000/api/orders/admin/order/${orderId}/status`,
                {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                }
            );

            const data = await res.json();

            if (res.ok) {
                setOrders((prev) =>
                    prev.map((order) =>
                        order._id === orderId ? { ...order, orderStatus: newStatus } : order
                    )
                );

                // Clear shipping info inputs after shipment confirmed
                if (newStatus === 'Shipped') {
                    setShippingInfo((prev) => {
                        const updated = { ...prev };
                        delete updated[orderId];
                        return updated;
                    });
                }
            } else {
                console.error('Update failed:', data.message || data);
            }
        } catch (error) {
            console.error('Failed to update order status:', error);
        }
    };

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

    return (
        <div className="admin-orders">
            <h2>All Orders</h2>

            {/* Filters */}
            <div className="filters">
                <input
                    type="text"
                    placeholder="Filter by User ID"
                    value={userFilter}
                    onChange={(e) => {
                        setUserFilter(e.target.value);
                        setPage(1);
                    }}
                    className="filter-input"
                />
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">All Statuses</option>
                    {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                            {status}
                        </option>
                    ))}
                </select>

                <select
                    value={limit}
                    onChange={(e) => {
                        setLimit(parseInt(e.target.value));
                        setPage(1);
                    }}
                >
                    {[5, 10, 20].map((num) => (
                        <option key={num} value={num}>
                            {num} per page
                        </option>
                    ))}
                </select>

                {/* Sorting */}
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="createdAt">Sort by Date</option>
                    <option value="totalPrice">Sort by Price</option>
                </select>

                <select value={order} onChange={(e) => setOrder(e.target.value)}>
                    <option value="desc">Descending</option>
                    <option value="asc">Ascending</option>
                </select>
            </div>

            {/* Orders List */}
            {loading ? (
                <p>Loading orders...</p>
            ) : orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (
                orders.map((order) => (
                    <div className="order-card" key={order._id}>
                        <p>
                            <strong>Order ID:</strong> {order._id}
                        </p>
                        <p>
                            <strong>User:</strong>{' '}
                            {order.user
                                ? `${order.user.name || 'Name N/A'} (${order.user.email || 'Email N/A'
                                })`
                                : 'Unknown User'}
                        </p>
                        <p>
                            <strong>Total Amount:</strong> ${order.totalPrice ?? 'N/A'}
                        </p>
                        <p>
                            <strong>Shipping Address:</strong>{' '}
                            {order.shippingAddress ? (
                                <>
                                    {order.shippingAddress.fullName && (
                                        <>{order.shippingAddress.fullName}, </>
                                    )}
                                    {order.shippingAddress.addressLine1},{' '}
                                    {order.shippingAddress.addressLine2 &&
                                        `${order.shippingAddress.addressLine2}, `}
                                    {order.shippingAddress.city}, {order.shippingAddress.state},{' '}
                                    {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                                    {order.shippingAddress.phoneNumber && (
                                        <> - {order.shippingAddress.phoneNumber}</>
                                    )}
                                </>
                            ) : (
                                'Not provided'
                            )}
                        </p>

                        <p>
                            <strong>Order Status:</strong>{' '}
                            <span className={`status-badge ${getStatusClass(order.orderStatus)}`}>
                                {order.orderStatus}
                            </span>{' '}
                            <select
                                value={order.orderStatus}
                                onChange={(e) => {
                                    const newStatus = e.target.value;

                                    if (newStatus === 'Shipped') {
                                        // Show shipping inputs but do NOT update backend yet
                                        setShippingInfo((prev) => ({
                                            ...prev,
                                            [order._id]: {
                                                trackingNumber: '',
                                                shippingCarrier: '',
                                                estimatedDeliveryDate: '',
                                            },
                                        }));

                                        // Update local UI state for status so dropdown reflects selection
                                        setOrders((prev) =>
                                            prev.map((o) =>
                                                o._id === order._id ? { ...o, orderStatus: newStatus } : o
                                            )
                                        );
                                    } else {
                                        // Remove shipping inputs for this order if present
                                        setShippingInfo((prev) => {
                                            const updated = { ...prev };
                                            delete updated[order._id];
                                            return updated;
                                        });

                                        // Update status immediately locally & backend for other statuses
                                        setOrders((prev) =>
                                            prev.map((o) =>
                                                o._id === order._id ? { ...o, orderStatus: newStatus } : o
                                            )
                                        );

                                        handleStatusChange(order._id, newStatus);
                                    }
                                }}
                            >
                                {STATUS_OPTIONS.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </p>

                        {/* Show shipping info inputs only if status is "Shipped" */}
                        {order.orderStatus === 'Shipped' && shippingInfo[order._id] && (
                            <div className="shipping-info">
                                <input
                                    type="text"
                                    placeholder="Tracking Number"
                                    value={shippingInfo[order._id].trackingNumber}
                                    onChange={(e) =>
                                        setShippingInfo((prev) => ({
                                            ...prev,
                                            [order._id]: {
                                                ...prev[order._id],
                                                trackingNumber: e.target.value,
                                            },
                                        }))
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="Shipping Carrier (e.g. UPS)"
                                    value={shippingInfo[order._id].shippingCarrier}
                                    onChange={(e) =>
                                        setShippingInfo((prev) => ({
                                            ...prev,
                                            [order._id]: {
                                                ...prev[order._id],
                                                shippingCarrier: e.target.value,
                                            },
                                        }))
                                    }
                                />
                                <input
                                    type="date"
                                    placeholder="Estimated Delivery Date"
                                    value={shippingInfo[order._id].estimatedDeliveryDate}
                                    onChange={(e) =>
                                        setShippingInfo((prev) => ({
                                            ...prev,
                                            [order._id]: {
                                                ...prev[order._id],
                                                estimatedDeliveryDate: e.target.value,
                                            },
                                        }))
                                    }
                                />
                                <button
                                    onClick={() =>
                                        handleStatusChange(order._id, 'Shipped', shippingInfo[order._id])
                                    }
                                    className="confirm-shipment-btn"
                                >
                                    Confirm Shipment
                                </button>
                            </div>
                        )}

                        <h4 style={{ marginTop: '1rem' }}>Products:</h4>
                        <ul>
                            {order.orderItems && order.orderItems.length > 0 ? (
                                order.orderItems.map((item, index) => (
                                    <li key={index} className="product-item">
                                        <img
                                            src={item.image || item.productImage || 'https://via.placeholder.com/50'}
                                            alt={item.name || `Product ${index + 1}`}
                                            className="product-image"
                                        />
                                        <span>
                                            {item.name || `Product ${index + 1}`} x {item.quantity} — ${item.price}
                                        </span>
                                    </li>
                                ))
                            ) : (
                                <li>No products found in this order.</li>
                            )}
                        </ul>
                    </div>
                ))
            )}

            {/* Pagination Controls */}
            <div className="pagination">
                <button onClick={() => setPage((p) => Math.max(p - 1, 1))} disabled={page === 1}>
                    Previous
                </button>
                <span>
                    Page {page} of {pages}
                </span>
                <button onClick={() => setPage((p) => Math.min(p + 1, pages))} disabled={page === pages}>
                    Next
                </button>
            </div>
        </div>
    );
};

export default AdminOrders;

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ShopContext } from '../Context/ShopContext';
import './CSS/PlaceOrder.css';

const PlaceOrder = () => {
    const navigate = useNavigate();
    const { clearCart } = useContext(ShopContext);

    // Cart & products
    const [cartData, setCartData] = useState({});
    const [products, setProducts] = useState([]);

    // Addresses
    const [addresses, setAddresses] = useState([]);
    const [loadingAddresses, setLoadingAddresses] = useState(true);

    // Shipping option: "saved" or "new"
    const [shippingOption, setShippingOption] = useState('saved');
    const [selectedAddressId, setSelectedAddressId] = useState(null);

    // New shipping address form
    const [newAddress, setNewAddress] = useState({
        fullName: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        country: '',
        phoneNumber: '',
    });

    // UI & status
    const [loading, setLoading] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [message, setMessage] = useState('');

    // Fetch cart, products and addresses on mount
    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth-token');
                if (!token) {
                    setMessage('Please log in to place an order.');
                    setLoading(false);
                    setLoadingAddresses(false);
                    return;
                }

                // Fetch cart
                const cartRes = await axios.post(
                    'http://localhost:4000/api/users/getcart',
                    {},
                    { headers: { 'auth-token': token } }
                );
                setCartData(cartRes.data);

                // Fetch products
                const productsRes = await axios.get('http://localhost:4000/api/products/allproducts');
                setProducts(productsRes.data);

                // Fetch saved addresses
                const addrRes = await axios.get('http://localhost:4000/api/users/address', {
                    headers: { 'auth-token': token },
                });
                setAddresses(addrRes.data);
                // Select default address if any
                const defaultAddr = addrRes.data.find(addr => addr.isDefault);
                if (defaultAddr) {
                    setSelectedAddressId(defaultAddr._id);
                    setShippingOption('saved');
                } else {
                    setShippingOption('new');
                }
            } catch (error) {
                console.error('Error fetching data:', error);
                setMessage('Failed to load data.');
            } finally {
                setLoading(false);
                setLoadingAddresses(false);
            }
        };

        fetchData();
    }, []);

    // Get order items from cart and products
    const getOrderItems = () => {
        const items = [];
        for (const productId in cartData) {
            const quantity = cartData[productId];
            if (quantity > 0) {
                const product = products.find(p => p.id === parseInt(productId));
                if (product) {
                    items.push({
                        productId: product.id,
                        name: product.name,
                        price: product.new_price,
                        quantity,
                        image: product.image,
                    });
                }
            }
        }
        return items;
    };

    // Calculate total price
    const calculateTotalPrice = () => {
        return getOrderItems().reduce((sum, item) => sum + item.price * item.quantity, 0);
    };

    // Handle new address form input change
    const handleNewAddressChange = (e) => {
        setNewAddress(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    // Handle placing order
    const placeOrder = async () => {
        setMessage('');
        setPlacingOrder(true);
        try {
            const token = localStorage.getItem('auth-token');
            if (!token) {
                setMessage('Please log in first.');
                setPlacingOrder(false);
                return;
            }

            const orderItems = getOrderItems();
            if (orderItems.length === 0) {
                setMessage('Your cart is empty.');
                setPlacingOrder(false);
                return;
            }

            // Determine shipping address object
            let shippingAddress = null;
            if (shippingOption === 'saved') {
                if (!selectedAddressId) {
                    setMessage('Please select a saved shipping address.');
                    setPlacingOrder(false);
                    return;
                }
                shippingAddress = addresses.find(addr => addr._id === selectedAddressId);
                if (!shippingAddress) {
                    setMessage('Selected shipping address not found.');
                    setPlacingOrder(false);
                    return;
                }
            } else {
                // Validate new address fields (simple example)
                if (!newAddress.fullName || !newAddress.addressLine1 || !newAddress.city || !newAddress.state || !newAddress.postalCode || !newAddress.country || !newAddress.phoneNumber) {
                    setMessage('Please fill in all required address fields.');
                    setPlacingOrder(false);
                    return;
                }
                shippingAddress = newAddress;
            }

            // Prepare payload
            const payload = {
                orderItems,
                totalPrice: calculateTotalPrice(),
                shippingAddress,
            };

            // Place order API call
            await axios.post('http://localhost:4000/api/orders/placeorder', payload, {
                headers: { 'auth-token': token },
            });

            setMessage('Order placed successfully!');

            // Clear cart on backend & frontend
            await axios.post('http://localhost:4000/api/users/clearcart', {}, {
                headers: { 'auth-token': token },
            });
            clearCart();

            // Optionally navigate to order history or home
            // navigate('/order-history');
        } catch (error) {
            console.error('Error placing order:', error);
            setMessage('Failed to place order.');
        } finally {
            setPlacingOrder(false);
        }
    };

    if (loading) return <div className="placeorder-wrapper">Loading cart and products...</div>;
    if (loadingAddresses) return <div className="placeorder-wrapper">Loading addresses...</div>;

    return (
        <div className="placeorder-wrapper" style={{ maxWidth: '600px', margin: 'auto', padding: '1rem' }}>
            <h2 className="placeorder-title">Place Your Order</h2>

            {getOrderItems().length === 0 ? (
                <p>Your cart is empty.</p>
            ) : (
                <>
                    <ul className="placeorder-list" style={{ listStyle: 'none', padding: 0 }}>
                        {getOrderItems().map((item, i) => (
                            <li
                                key={i}
                                className="placeorder-item"
                                style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}
                            >
                                <img
                                    src={products.find(p => p.id === item.productId)?.image}
                                    alt={item.name}
                                    style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '5px' }}
                                />
                                <span>{item.name} × {item.quantity}</span>
                                <span style={{ marginLeft: 'auto' }}>${(item.price * item.quantity).toFixed(2)}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="placeorder-total" style={{ marginTop: '1rem', fontWeight: 'bold' }}>
                        Total Price: ${calculateTotalPrice().toFixed(2)}
                    </div>

                    <div style={{ marginTop: '2rem' }} className="placeorder-shipping">
                        <h3>Shipping Address</h3>
                        <div style={{ marginBottom: '1rem' }}>
                            <label>
                                <input
                                    type="radio"
                                    name="shippingOption"
                                    value="saved"
                                    checked={shippingOption === 'saved'}
                                    onChange={() => setShippingOption('saved')}
                                    disabled={addresses.length === 0}
                                />
                                Use saved shipping address
                            </label>

                            {shippingOption === 'saved' && addresses.length === 0 && (
                                <p>No saved address found.</p>
                            )}

                            {shippingOption === 'saved' && addresses.length > 0 && (
                                <div className="address-list" style={{ marginTop: '0.5rem' }}>
                                    {addresses.map(addr => (
                                        <div key={addr._id} className="address-item">
                                            <label>
                                                <input
                                                    type="radio"
                                                    name="selectedAddress"
                                                    value={addr._id}
                                                    checked={selectedAddressId === addr._id}
                                                    onChange={() => setSelectedAddressId(addr._id)}
                                                />
                                                {addr.fullName}, {addr.addressLine1}, {addr.addressLine2 ? addr.addressLine2 + ',' : ''} {addr.city}, {addr.state}, {addr.postalCode}, {addr.country} - {addr.phoneNumber}
                                                {addr.isDefault && <strong> (Default)</strong>}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <label>
                                <input
                                    type="radio"
                                    name="shippingOption"
                                    value="new"
                                    checked={shippingOption === 'new'}
                                    onChange={() => setShippingOption('new')}
                                />
                                Enter new shipping address
                            </label>

                            {shippingOption === 'new' && (
                                <div className="new-address-form" style={{ marginTop: '0.5rem' }}>
                                    <div>
                                        <label>Full Name *</label><br />
                                        <input type="text" name="fullName" value={newAddress.fullName} onChange={handleNewAddressChange} />
                                    </div>
                                    <div>
                                        <label>Address Line 1 *</label><br />
                                        <input type="text" name="addressLine1" value={newAddress.addressLine1} onChange={handleNewAddressChange} />
                                    </div>
                                    <div>
                                        <label>Address Line 2</label><br />
                                        <input type="text" name="addressLine2" value={newAddress.addressLine2} onChange={handleNewAddressChange} />
                                    </div>
                                    <div>
                                        <label>City *</label><br />
                                        <input type="text" name="city" value={newAddress.city} onChange={handleNewAddressChange} />
                                    </div>
                                    <div>
                                        <label>State *</label><br />
                                        <input type="text" name="state" value={newAddress.state} onChange={handleNewAddressChange} />
                                    </div>
                                    <div>
                                        <label>Postal Code *</label><br />
                                        <input type="text" name="postalCode" value={newAddress.postalCode} onChange={handleNewAddressChange} />
                                    </div>
                                    <div>
                                        <label>Country *</label><br />
                                        <input type="text" name="country" value={newAddress.country} onChange={handleNewAddressChange} />
                                    </div>
                                    <div>
                                        <label>Phone Number *</label><br />
                                        <input type="text" name="phoneNumber" value={newAddress.phoneNumber} onChange={handleNewAddressChange} />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>


                    <button
                        onClick={placeOrder}
                        disabled={placingOrder || getOrderItems().length === 0}
                        className="placeorder-button placeorder-place-btn"
                        style={{ marginTop: '2rem', padding: '10px 20px', fontSize: '16px' }}
                    >
                        {placingOrder ? 'Placing Order...' : 'Place Order'}
                    </button>

                    <button
                        onClick={() => navigate('/order-history')}
                        className="placeorder-button placeorder-history-btn"
                        style={{ marginTop: '1rem', padding: '8px 20px' }}
                    >
                        View Order History
                    </button>

                    {message && <p className="placeorder-message" style={{ marginTop: '1rem', color: 'red' }}>{message}</p>}
                </>
            )}
        </div>
    );
};

export default PlaceOrder;

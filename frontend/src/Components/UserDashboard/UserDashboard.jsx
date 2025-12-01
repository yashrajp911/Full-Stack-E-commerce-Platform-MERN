import React, { useEffect, useState } from 'react';
import './UserDashboard.css';
import Sidebar from './Sidebar'

function UserDashboard() {
    const [profile, setProfile] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const [shippingAddresses, setShippingAddresses] = useState([]);
    const [addressForm, setAddressForm] = useState({
        fullName: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        country: '',
        phoneNumber: '',
        isDefault: false,
    });
    const [editingAddressId, setEditingAddressId] = useState(null);

    const [profileForm, setProfileForm] = useState({
        name: '',
        password: '',
    });

    useEffect(() => {
        fetchUserProfile();
        fetchShippingAddresses();
    }, []);

    const fetchUserProfile = async () => {
        const token = localStorage.getItem('auth-token');
        if (!token) {
            setError('Please log in first!');
            return;
        }
        setLoading(true);
        try {
            const res = await fetch('http://localhost:4000/api/users/profile', {
                headers: { 'auth-token': token },
            });
            if (!res.ok) throw new Error('Failed to fetch profile');
            const data = await res.json();
            setProfile(data);
            setProfileForm({ name: data.name, password: '' });
            setError(null);
        } catch (err) {
            setError(err.message);
            setProfile(null);
        } finally {
            setLoading(false);
        }
    };

    const fetchShippingAddresses = async () => {
        const token = localStorage.getItem('auth-token');
        if (!token) return;
        try {
            const res = await fetch('http://localhost:4000/api/users/address', {
                headers: { 'auth-token': token },
            });
            if (!res.ok) throw new Error('Failed to fetch addresses');
            const data = await res.json();
            setShippingAddresses(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('auth-token');
        if (!token) return;

        try {
            const res = await fetch('http://localhost:4000/api/users/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': token,
                },
                body: JSON.stringify(profileForm),
            });
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Failed to update profile');
            }
            alert('Profile updated successfully!');
            fetchUserProfile();
        } catch (err) {
            alert('Error: ' + err.message);
        }
    };

    const handleAddressChange = (e) => {
        const { name, value, type, checked } = e.target;
        setAddressForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleAddressSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('auth-token');
        if (!token) return;

        try {
            let res;
            if (editingAddressId) {
                res = await fetch(`http://localhost:4000/api/users/address/${editingAddressId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'auth-token': token,
                    },
                    body: JSON.stringify(addressForm),
                });
            } else {
                res = await fetch('http://localhost:4000/api/users/address', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'auth-token': token,
                    },
                    body: JSON.stringify(addressForm),
                });
            }

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Failed to save address');
            }

            alert(editingAddressId ? 'Address updated!' : 'Address added!');
            setAddressForm({
                fullName: '',
                addressLine1: '',
                addressLine2: '',
                city: '',
                state: '',
                postalCode: '',
                country: '',
                phoneNumber: '',
                isDefault: false,
            });
            setEditingAddressId(null);
            fetchShippingAddresses();
        } catch (err) {
            alert('Error: ' + err.message);
        }
    };

    const handleEditAddress = (address) => {
        setAddressForm(address);
        setEditingAddressId(address._id);
    };

    const handleDeleteAddress = async (addressId) => {
        if (!window.confirm('Are you sure you want to delete this address?')) return;
        const token = localStorage.getItem('auth-token');
        try {
            const res = await fetch(`http://localhost:4000/api/users/address/${addressId}`, {
                method: 'DELETE',
                headers: { 'auth-token': token },
            });
            if (!res.ok) throw new Error('Failed to delete address');
            alert('Address deleted!');
            fetchShippingAddresses();
        } catch (err) {
            alert('Error: ' + err.message);
        }
    };

    return (
        <>
            <div className="user-dashboard-container" style={{ display: 'flex' }}>

                {/* Main Content Area */}
                <div style={{ flex: 1, paddingRight: '20px' }}>
                    <h1>User Dashboard</h1>
                    {error && <p className="user-dashboard-error">{error}</p>}
                    {loading && <p>Loading...</p>}

                    {profile && (
                        <section className="user-dashboard-profile-section">
                            <h2>Profile</h2>
                            <form onSubmit={handleProfileUpdate} className="user-dashboard-profile-form">
                                <label>
                                    Name:
                                    <input
                                        type="text"
                                        name="name"
                                        value={profileForm.name}
                                        onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                                        required
                                    />
                                </label>
                                <label>
                                    Password:
                                    <input
                                        type="password"
                                        name="password"
                                        value={profileForm.password}
                                        onChange={e => setProfileForm({ ...profileForm, password: e.target.value })}
                                        placeholder="Leave blank to keep current"
                                    />
                                </label>
                                <button type="submit">Update Profile</button>
                            </form>
                        </section>
                    )}

                    <section className="user-dashboard-addresses-section">
                        <h2>Shipping Addresses</h2>

                        {shippingAddresses.length === 0 ? (
                            <p>No shipping addresses found.</p>
                        ) : (
                            <ul className="user-dashboard-address-list">
                                {shippingAddresses.map(addr => (
                                    <li key={addr._id} className={addr.isDefault ? 'user-dashboard-default-address' : ''}>
                                        <p><strong>{addr.fullName}</strong> {addr.isDefault && <em>(Default)</em>}</p>
                                        <p>{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}</p>
                                        <p>{addr.city}, {addr.state}, {addr.postalCode}</p>
                                        <p>{addr.country}</p>
                                        <p>Phone: {addr.phoneNumber}</p>
                                        <button onClick={() => handleEditAddress(addr)}>Edit</button>
                                        <button onClick={() => handleDeleteAddress(addr._id)}>Delete</button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <h3>{editingAddressId ? 'Edit Address' : 'Add New Address'}</h3>
                        <form onSubmit={handleAddressSubmit} className="user-dashboard-address-form">
                            <label>
                                Full Name:
                                <input
                                    name="fullName"
                                    value={addressForm.fullName}
                                    onChange={handleAddressChange}
                                    required
                                />
                            </label>
                            <label>
                                Address Line 1:
                                <input
                                    name="addressLine1"
                                    value={addressForm.addressLine1}
                                    onChange={handleAddressChange}
                                    required
                                />
                            </label>
                            <label>
                                Address Line 2:
                                <input
                                    name="addressLine2"
                                    value={addressForm.addressLine2}
                                    onChange={handleAddressChange}
                                />
                            </label>
                            <label>
                                City:
                                <input
                                    name="city"
                                    value={addressForm.city}
                                    onChange={handleAddressChange}
                                    required
                                />
                            </label>
                            <label>
                                State:
                                <input
                                    name="state"
                                    value={addressForm.state}
                                    onChange={handleAddressChange}
                                    required
                                />
                            </label>
                            <label>
                                Postal Code:
                                <input
                                    name="postalCode"
                                    value={addressForm.postalCode}
                                    onChange={handleAddressChange}
                                    required
                                />
                            </label>
                            <label>
                                Country:
                                <input
                                    name="country"
                                    value={addressForm.country}
                                    onChange={handleAddressChange}
                                    required
                                />
                            </label>
                            <label>
                                Phone Number:
                                <input
                                    name="phoneNumber"
                                    value={addressForm.phoneNumber}
                                    onChange={handleAddressChange}
                                    required
                                />
                            </label>
                            <label>
                                <input
                                    type="checkbox"
                                    name="isDefault"
                                    checked={addressForm.isDefault}
                                    onChange={handleAddressChange}
                                />
                                Set as default address
                            </label>
                            <button type="submit">{editingAddressId ? 'Update Address' : 'Add Address'}</button>
                            {editingAddressId && (
                                <button type="button" onClick={() => {
                                    setEditingAddressId(null);
                                    setAddressForm({
                                        fullName: '',
                                        addressLine1: '',
                                        addressLine2: '',
                                        city: '',
                                        state: '',
                                        postalCode: '',
                                        country: '',
                                        phoneNumber: '',
                                        isDefault: false,
                                    });
                                }}>
                                    Cancel
                                </button>
                            )}
                        </form>
                    </section>
                </div>
            </div>
            <Sidebar />
        </>
    );
}

export default UserDashboard;

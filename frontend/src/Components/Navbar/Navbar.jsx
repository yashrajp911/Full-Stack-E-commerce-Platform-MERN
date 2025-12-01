import React, { useContext, useRef, useState } from 'react';
import './Navbar.css';
import logo from '../Assets/logo.png';
import cart_icon from '../Assets/cart_icon.png';
import nav_dropdown from '../Assets/nav_dropdown.png';
import { Link } from 'react-router-dom';
import { ShopContext } from '../../Context/ShopContext';
import user_icon from '../Assets/user.png';

export const Navbar = () => {
    const [menu, setMenu] = useState('shop');
    const { getTotalCartItems } = useContext(ShopContext);
    const menuref = useRef();

    const dropdown_toggle = (e) => {
        menuref.current.classList.toggle('nav-menu-visible');
        e.target.classList.toggle('open');
    };

    const isLoggedIn = !!localStorage.getItem('auth-token');

    return (
        <div className="Navbar">
            <Link to="/" className="nav-logo">
                <img src={logo} alt="logo" />
                <p>Velouré</p>
            </Link>

            <img
                className="nav-dropdown"
                onClick={dropdown_toggle}
                src={nav_dropdown}
                alt="menu"
            />

            <ul ref={menuref} className="nav-menu">
                <li onClick={() => setMenu('Shop')}>
                    <Link
                        to="/"
                        style={{ textDecoration: 'none', color: 'black', fontWeight: 'bold' }}
                    >
                        Shop
                    </Link>
                    {menu === 'Shop' && <hr />}
                </li>
                <li onClick={() => setMenu('mens')}>
                    <Link
                        to="/mens"
                        style={{ textDecoration: 'none', color: 'black', fontWeight: 'bold' }}
                    >
                        Men
                    </Link>
                    {menu === 'mens' && <hr />}
                </li>
                <li onClick={() => setMenu('womens')}>
                    <Link
                        to="/womens"
                        style={{ textDecoration: 'none', color: 'black', fontWeight: 'bold' }}
                    >
                        Women
                    </Link>
                    {menu === 'womens' && <hr />}
                </li>
                <li onClick={() => setMenu('kids')}>
                    <Link
                        to="/kids"
                        style={{ textDecoration: 'none', color: 'black', fontWeight: 'bold' }}
                    >
                        Kids
                    </Link>
                    {menu === 'kids' && <hr />}
                </li>
            </ul>

            <div className="nav-login-cart">
                {isLoggedIn && (
                    <Link to="/userdashboard" style={{ textDecoration: 'none' }}>
                        <button style={{ marginRight: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <img
                                src={user_icon}
                                alt="Dashboard Icon"
                                style={{ width: '24px', height: '24px', textDecoration: 'none', marginLeft: '4px' }}
                            />
                            Dashboard
                        </button>
                    </Link>
                )}


                {isLoggedIn ? (
                    <button
                        onClick={() => {
                            localStorage.removeItem('auth-token');
                            window.location.replace('/');
                        }}
                    >
                        Logout
                    </button>
                ) : (
                    <Link to="/login">
                        <button>Login</button>
                    </Link>
                )}

                <Link to="/cart">
                    <img src={cart_icon} alt="cart" />
                </Link>
                <div className="nav-cart-count">{getTotalCartItems()}</div>
            </div>
        </div>
    );
};

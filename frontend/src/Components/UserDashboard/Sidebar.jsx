import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Sidebar.css';

function Sidebar() {
    const [isOpen, setIsOpen] = useState(false);

    const toggleSidebar = () => {
        setIsOpen(!isOpen);
    };

    return (
        <>
            <button className="sidebar-toggle" onClick={toggleSidebar}>
                {isOpen ? '✖ Close' : '☰ Quick Links'}
            </button>

            <div className={`quick-links ${isOpen ? 'open' : 'closed'}`}>
                <h3>Quick Links</h3>
                <ul className="ul">
                    <li className="li">
                        <Link to="/order-history">
                            <button className="order-history">
                                Order History
                            </button>
                        </Link>
                    </li>
                </ul>
            </div>
        </>
    );
}

export default Sidebar;

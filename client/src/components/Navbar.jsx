import React, { useState } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';
import { Link } from "react-router-dom";

import * as fontStyles from "../styles/fontStyles";

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const toggleMenu = () => setIsOpen(!isOpen);
    const navLinksStyle = fontStyles.textFontStyle;
    const navLinksSlideStyle = {
        fontFamily: "var(--font-title)",
        fontSize: "var(--font-small-text-size)",
        color: "var(--white)",
        mixBlendMode: "difference"
    };

    return (
        <>
            {/* Navbar for desktop */}
            <nav className="fixed top-0 left-0 w-full hidden md:flex justify-end px-8 py-4 z-300">
                <ul className="flex space-x-6">
                    <li><Link to="/" className={`${navLinksStyle}`}>Home</Link></li>
                    <li><Link to="/blogs" className={`${navLinksStyle}`}>Blogs</Link></li>
                    <li><Link to="/users" className={`${navLinksStyle}`}>Users</Link></li>
                    <li><Link to="/profile" className={`${navLinksStyle}`}>Profile</Link></li>
                    <li><Link to="/search" className={`${navLinksStyle}`}>Search</Link></li>
                    <li><Link to="/login" className={`${navLinksStyle}`}>Login</Link></li>
                    <li><Link to="/register" className={`${navLinksStyle}`}>Register</Link></li>
                    <li><Link to="/create-post" className={`${navLinksStyle}`}>Buat Postingan</Link></li>
                </ul>
            </nav>

            {/* Mobile hamburger */}
            <button
                onClick={toggleMenu}
                className="md:hidden fixed top-4 right-4 z-310 text-black"
                aria-label="Toggle menu"
            >
                {isOpen ? <FaTimes size={24} className='text-white' /> : <FaBars size={24} />}
            </button>

            {/* Slide menu */}
            <div
                className={`md:hidden fixed top-0 left-0 h-screen w-screen z-300 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'
                    } bg-black`}
            >
                <ul className="flex flex-col items-center justify-center h-full space-y-6">
                    <li><Link to="/" style={navLinksSlideStyle} onClick={toggleMenu}>Home</Link></li>
                    <li><Link to="/blogs" style={navLinksSlideStyle} onClick={toggleMenu}>Blogs</Link></li>
                    <li><Link to="/users" style={navLinksSlideStyle} onClick={toggleMenu}>Users</Link></li>
                    <li><Link to="/profile" style={navLinksSlideStyle} onClick={toggleMenu}>Profile</Link></li>
                    <li><Link to="/search" style={navLinksSlideStyle} onClick={toggleMenu}>Search</Link></li>
                    <li><Link to="/login" style={navLinksSlideStyle} onClick={toggleMenu}>Login</Link></li>
                    <li><Link to="/register" style={navLinksSlideStyle} onClick={toggleMenu}>Register</Link></li>
                </ul>
            </div>
        </>
    );
};

export default Navbar;

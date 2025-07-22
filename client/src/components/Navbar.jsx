import React, { useState } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';

// import { Link } from "react-router-dom";
import pkg from "react-router-dom";
const { Link } = pkg;

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const toggleMenu = () => setIsOpen(!isOpen);
    const navLinksStyle = {
        fontFamily: "var(--font-title)",
        fontSize: "var(--font-small-text-size)",
        color: "var(--black)",
        mixBlendMode: "difference"
    };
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
                    <li><Link to="/" style={navLinksStyle}>HOME</Link></li>
                    <li><Link to="/blogs" style={navLinksStyle}>BLOGS</Link></li>
                    <li><Link to="/users" style={navLinksStyle}>USERS</Link></li>
                    <li><Link to="/profile" style={navLinksStyle}>PROFILE</Link></li>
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
                className={`md:hidden fixed top-0 left-0 h-screen w-screen z-300 transform transition-transform duration-300 ease-in-out ${
                isOpen ? 'translate-x-0' : 'translate-x-full'
            } bg-black`}
            >
                <ul className="flex space-x-6">
                    <li><Link to="/" style={navLinksSlideStyle}>HOME</Link></li>
                    <li><Link to="/blogs" style={navLinksSlideStyle}>BLOGS</Link></li>
                    <li><Link to="/users" style={navLinksSlideStyle}>USERS</Link></li>
                    <li><Link to="/profile" style={navLinksSlideStyle}>PROFILE</Link></li>
                </ul>
            </div>
        </>
    );
};

export default Navbar;
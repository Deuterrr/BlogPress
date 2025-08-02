import React, { useState } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';
import { Link, useLocation } from "react-router-dom";

import * as fontStyles from "../styles/fontStyles";

const Navbar = () => {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const toggleMenu = () => setIsOpen(!isOpen);

    const isActive = (path) => location.pathname === path;

    const navLinksStyle = (path) => `
        ${fontStyles.navText}
        overflow-x-hidden 
        text-center 
        pt-1 px-3
        inline-block
        
        hover:font-[Inter-SemiBold]
        hover:tracking-[-0.2px]
        hover:border-(--light-grey)
        hover:text-(--black)
        
        ${location.pathname === path 
            ? `font-[Inter-SemiBold] border-(--light-grey) text-(--dark-grey) tracking-[-0.2px] pb-2 border-b-8`
            : `text-(--dark-grey) border-(--white) pb-4 animated-bottom-border`
        }
    `;
    const navLinksSlideStyle = {
        fontFamily: "var(--font-title)",
        fontSize: "var(--font-small-text-size)",
        color: "var(--white)",
        mixBlendMode: "difference"
    };

    return (
        <>
            {/* Navbar for desktop */}
            <div className="fixed top-0 left-0 hidden md:flex flex-col w-full items-center z-300 bg-(--white)">
                <nav className="grid grid-cols-2 w-full pt-6">
                    {/* Column 1: Blogpress Title */}
                    <div className="flex items-end pl-11 gap-12">
                        <p className={`${fontStyles.pageTitle} text-(--dark-blue-soft) pb-4`}>
                            Blogpress
                        </p>
                        <div className="flex flex-row">
                            <ul className="flex flex-row items-end">
                                <li className='flex items-end'><Link to="/"         className={navLinksStyle("/")}>Home</Link></li>
                                <li className='flex items-end'><Link to="/search"   className={navLinksStyle("/search")}>Search</Link></li>
                                <li className='flex items-end'><Link to="/blogs"    className={navLinksStyle("/blogs")}>All Blogs</Link></li>
                                <li className='flex items-end'><Link to="/about"    className={navLinksStyle("/about")}>About</Link></li>
                            </ul>
                        </div>
                    </div>

                    {/* Column 2: User/Auth Links */}
                    <div className="flex flex-row gap-12 items-center justify-end pr-12">
                        <div className="flex flex-row h-full">
                            {/* <ul className="flex flex-row space-x-4">
                                <li><Link to="/getstarted" className={navLinksStyle}>Get Started</Link></li>
                                <li><Link to="/login" className={navLinksStyle}>Login</Link></li>
                                <li><Link to="/register" className={navLinksStyle}>Register</Link></li>
                            </ul> */}
                            <ul className="flex flex-row">
                                <li className='flex items-end'><Link to="#" className={navLinksStyle("/#")}>Create</Link></li>
                                <li className='flex items-end'><Link to="#" className={navLinksStyle("/#")}>Notification</Link></li>
                                <li className='flex items-end mb-2 ml-10'>
                                    <Link to="/profile" className={``}>
                                        <div className="flex w-11 h-11 bg-(--light-grey)"></div>
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                </nav>

                {/* Bottom lines */}
                <div className="w-full flex flex-col gap-2 px-12">
                    <div className="w-full border-b-4 border-(--light-grey)"></div>
                    <div className="w-full border-b-2 border-(--light-grey)"></div>
                </div>
            </div>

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

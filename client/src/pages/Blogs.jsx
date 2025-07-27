import { useEffect, useRef, useState } from "react";

import { Link } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

export default function Home() {
    return (
        <div className="flex flex-col w-full min-w-[320px] 
        md:gap-28 gap-12
        "
            >
            {/* Navbar */}
            <Navbar />
            {/* Overview */}
            <div className="flex flex-col w-full h-screen max-h-screen bg-blue-250">
            </div>

            {/* Footer Section */}
            <Footer />
        </div>
    );
}
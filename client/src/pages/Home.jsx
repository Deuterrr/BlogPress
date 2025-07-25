import { titleFontStyle } from '../styles/fontStyles.js';
import { headerFontStyle } from '../styles/fontStyles.js';
import { textFontStyle } from '../styles/fontStyles.js';

import Navbar from "../components/Navbar.jsx";
import { useEffect, useState } from 'react';

export default function Home() {
    const [blogs, setBlogs] = useState([]);

    useEffect(() => {
        fetch('api/blogs')
            .then(res => res.json())
            .then(data => setBlogs(data));
    }, []);

    return (
        <div className="flex flex-col w-full min-w-[320px]">
            <Navbar />

            {/* Header */}
            <div className="flex w-full mt-[22%] px-[20px] pt-[50px] pb-[15px]">
                <p className={titleFontStyle}>BlogPress</p>
            </div>

            <div className="flex flex-col box-border w-full">
                <div className="pt-[50px] pb-[15px] px-[30px]">
                    <p className={headerFontStyle}>Latest</p>
                </div>

                {/* Scrollable Container Wrapper */}
                <div className="overflow-hidden">
                    {/* Actual Scrolling Container */}
                    <div
                    className="flex overflow-x-auto scroll-smooth snap-x snap-mandatory gap-[16px] px-[30px] scroll-px-[30px] pb-8"
                    >
                        {blogs.map((blog) => (
                            <div
                            key={blog.id}
                            className="flex-shrink-0 w-[420px] snap-start flex flex-col gap-2"
                            >
                            {/* Image */}
                            <div className="h-[480px] bg-blue-200">
                                <img
                                src={blog.image}
                                alt={blog.title}
                                className="w-full h-full object-cover"
                                />
                            </div>

                            {/* Title */}
                            <div>
                                <p className="font-bold">{blog.title}</p>
                            </div>

                            {/* Description */}
                            <div>
                                <p className={textFontStyle}>{blog.description}</p>
                            </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
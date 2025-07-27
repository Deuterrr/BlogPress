import { useEffect, useState } from 'react';
import { Link } from "react-router-dom";

import * as fontStyles from "../styles/fontStyles";

import Navbar from "../components/Navbar.jsx";
import Footer from '../components/Footer.jsx';

export default function Home() {
    const [blogs, setBlogs] = useState([]);
    const colorTextHome = "text-(--black)";

    useEffect(() => {
        fetch('api/blogs')
            .then(res => res.json())
            .then(data => setBlogs(data));
    }, []);

    return (
        <div className="flex flex-col w-full min-w-[320px] gap-6">
            <Navbar />

            {/* Header */}
            <div className="flex flex-col pt-24 px-12 items-center gap-2">
                <p className={`${fontStyles.titleFontStyle} ${colorTextHome} text-(--black) pb-4`}>
                    Blogpress
                </p>
                <div className="flex w-full border-b-4 border-(--black)"></div>
                <div className="flex w-full border-b-2 border-(--black)"></div>
            </div>

            {/* Announcement */}
            <div className="flex pt-4 flex-col box-border w-full gap-2">
                <div className="px-12">
                    <h1 className={`${fontStyles.headerSectionFontStyle} ${colorTextHome}`}>
                        Announcement
                    </h1>
                </div>

                {/* Scrollable Container Wrapper */}
                <div className="overflow-hidden">
                    {/* Scrolling Container */}
                    <div
                    className="flex overflow-x-auto scroll-smooth snap-x snap-mandatory gap-4 px-12 scroll-px-12 pb-2 no-scrollbar"
                    >
                        {blogs.map((blog) => (
                            <div
                            key={blog.id}
                            className="flex-shrink-0 w-[420px] snap-start flex flex-col gap-2"
                            >
                                {/* Image */}
                                <div className="h-[480px] bg-(--light-grey)">
                                    <img
                                    src={blog.image}
                                    alt={blog.title}
                                    className="w-full h-full object-cover"
                                    />
                                </div>
                                {/* Title */}
                                <h2 className={`${fontStyles.headerFontStyle} ${colorTextHome}`}>
                                    {blog.title}
                                </h2>
                                {/* Description */}
                                <p className={`${fontStyles.textFontStyle} ${colorTextHome} px-[2px]`}>
                                    {blog.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex mx-12 border-b-2 border-(--black)"></div>
            </div>

            {/* Latest Blogs */}
            <div className="flex mx-12 flex-row box-border gap-0 pb-4">

                <div className="flex pt-4 pr-4 flex-col box-border w-[78%] gap-2 border-r-2 border-(--black)">
                    <div className="">
                        <h1 className={`${fontStyles.headerSectionFontStyle} ${colorTextHome}`}>
                            Latest
                        </h1>
                    </div>

                    {/* Grid Wrapper */}
                    <div className="pb-12">
                        <div className="grid grid-cols-1 gap-4">
                            {/* First Row: 1 Blog */}
                            <div className="grid grid-cols-1">
                            {blogs.slice(0, 1).map((blog) => (
                                <div key={blog.id} className="flex flex-col gap-2 pb-4">
                                    {/* Image */}
                                    <div className="h-[480px] bg-(--light-grey)">
                                        <img
                                        src={blog.image}
                                        alt={blog.title}
                                        className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <h2 className={`${fontStyles.headerFontStyle} ${colorTextHome}`}>
                                        {blog.title}
                                    </h2>
                                    <p className={`${fontStyles.textFontStyle} ${colorTextHome} px-[2px]`}>
                                        {blog.description}
                                    </p>
                                </div>
                            ))}
                            </div>
                            {/* Second Row: 2 Blogs */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {blogs.slice(1, 3).map((blog) => (
                                <div key={blog.id} className="flex flex-col gap-2">
                                    {/* Image */}
                                    <div className="h-[480px] bg-(--light-grey)">
                                        <img
                                        src={blog.image}
                                        alt={blog.title}
                                        className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <h2 className={`${fontStyles.headerFontStyle} ${colorTextHome}`}>
                                        {blog.title}
                                    </h2>
                                    <p className={`${fontStyles.textFontStyle} ${colorTextHome} px-[2px]`}>
                                        {blog.description}
                                    </p>
                                </div>
                            ))}
                            </div>
                        </div>

                        {/* Bottom Navigation */}
                        <div className="pt-8 text-center">
                            <Link to="/blogs" className={`${fontStyles.textFontStyle} underline`}>
                            See more blogs
                            </Link>
                        </div>
                    </div>
                    {/* border */}
                    </div>

                {/* Active Figures */}
                <div className="flex-1 pt-4 flex-col box-border w-full gap-2">
                    <div className="pl-4">
                        <h1 className={`${fontStyles.headerSectionFontStyle} ${colorTextHome}`}>
                            Active Figures
                        </h1>
                    </div>

                    {/* Scrollable Container Wrapper */}
                    <div className="overflow-hidden">
                        {/* Scrolling Container */}
                        <div
                        className="flex overflow-x-auto scroll-smooth snap-x snap-mandatory gap-[16px] px-12 scroll-px-12 pb-8 no-scrollbar"
                        >
                            
                        </div>
                    </div>
                </div>
            </div>


            <Footer />
        </div>
    );
}
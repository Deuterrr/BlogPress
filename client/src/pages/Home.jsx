import { useEffect, useState } from 'react';
import { Link } from "react-router-dom";

import * as fontStyles from "../styles/fontStyles";

import Navbar from "../components/Navbar.jsx";
import Footer from '../components/Footer.jsx';

export default function Home() {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const colorTextHome = "text-gray-900"; // Menggunakan class Tailwind standar

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const response = await fetch('http://127.0.0.1:5000/api/blogs');

                if (response.ok) {
                    const data = await response.json();

                    // --- PERUBAHAN DI SINI ---
                    // Logika sort yang lebih aman untuk menangani data yang tidak konsisten
                    const sortedBlogs = [...data].sort((a, b) => {
                        // Gunakan optional chaining (?.) untuk menghindari error jika timestamps tidak ada
                        // Beri nilai default jika tanggal tidak ditemukan
                        const dateA = a.timestamps?.posted_at ? new Date(a.timestamps.posted_at) : 0;
                        const dateB = b.timestamps?.posted_at ? new Date(b.timestamps.posted_at) : 0;
                        return dateB - dateA; // Urutkan dari yang terbaru ke terlama
                    });

                    setBlogs(sortedBlogs);
                } else {
                    console.error('Gagal mengambil data dari server:', response.statusText);
                }
            } catch (err) {
                console.error("Tidak dapat terhubung ke backend:", err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchBlogs();
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col w-full min-w-[320px] gap-6 animate-pulse">
                <Navbar />
                <div className="flex justify-center items-center h-screen">Memuat blog...</div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="flex flex-col w-full min-w-[320px] gap-6">
            <Navbar />

            {/* Header */}
            <div className="flex flex-col pt-24 px-12 items-center gap-2">
                <p className={`${fontStyles.titleFontStyle} ${colorTextHome} pb-4`}>
                    Blogpress
                </p>
                <div className="flex w-full border-b-4 border-gray-900"></div>
                <div className="flex w-full border-b-2 border-gray-900"></div>
            </div>

            {/* Announcement */}
            <div className="flex pt-4 flex-col box-border w-full gap-2">
                <div className="px-12">
                    <h1 className={`${fontStyles.headerSectionFontStyle} ${colorTextHome}`}>
                        Announcement
                    </h1>
                </div>
                <div className="overflow-hidden">
                    <div className="flex overflow-x-auto scroll-smooth snap-x snap-mandatory gap-4 px-12 scroll-px-12 pb-2 no-scrollbar">
                        {blogs.length > 0 ? (
                            blogs.map((blog) => (
                                <Link to={`/blogs/${blog._id}`} key={blog._id} className="flex-shrink-0 w-[420px] snap-start flex flex-col gap-2 no-underline">
                                    <div className="h-[480px] bg-gray-200">
                                        {blog.image && (
                                            <img
                                                src={blog.image}
                                                alt={blog.title}
                                                className="w-full h-full object-cover"
                                            />
                                        )}
                                    </div>
                                    <h2 className={`${fontStyles.headerFontStyle} ${colorTextHome}`}>
                                        {blog.title}
                                    </h2>
                                    <p className={`${fontStyles.textFontStyle} ${colorTextHome} px-[2px]`}>
                                        {blog.description}
                                    </p>
                                </Link>
                            ))
                        ) : (
                            <p className="px-12 text-gray-500">Tidak ada pengumuman saat ini.</p>
                        )}
                    </div>
                </div>
                <div className="flex mx-12 border-b-2 border-gray-900"></div>
            </div>

            {/* Latest Blogs */}
            <div className="flex mx-12 flex-row box-border gap-0 pb-4">
                <div className="flex pt-4 pr-4 flex-col box-border w-[78%] gap-2 border-r-2 border-gray-900">
                    <div>
                        <h1 className={`${fontStyles.headerSectionFontStyle} ${colorTextHome}`}>
                            Latest
                        </h1>
                    </div>
                    {blogs.length > 0 ? (
                        <div className="pb-12">
                            <div className="grid grid-cols-1 gap-4">
                                {/* First Row: 1 Blog */}
                                {blogs.slice(0, 1).map((blog) => (
                                    <Link to={`/blogs/${blog._id}`} key={blog._id} className="flex flex-col gap-2 pb-4 no-underline">
                                        <div className="h-[480px] bg-gray-200">
                                            {blog.image && (
                                                <img
                                                    src={blog.image}
                                                    alt={blog.title}
                                                    className="w-full h-full object-cover"
                                                />
                                            )}
                                        </div>
                                        <h2 className={`${fontStyles.headerFontStyle} ${colorTextHome}`}>
                                            {blog.title}
                                        </h2>
                                        <p className={`${fontStyles.textFontStyle} ${colorTextHome} px-[2px]`}>
                                            {blog.description}
                                        </p>
                                    </Link>
                                ))}
                                {/* Second Row: 2 Blogs */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {blogs.slice(1, 3).map((blog) => (
                                        <Link to={`/blogs/${blog._id}`} key={blog._id} className="flex flex-col gap-2 no-underline">
                                            <div className="h-[480px] bg-gray-200">
                                                {blog.image && (
                                                    <img
                                                        src={blog.image}
                                                        alt={blog.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                )}
                                            </div>
                                            <h2 className={`${fontStyles.headerFontStyle} ${colorTextHome}`}>
                                                {blog.title}
                                            </h2>
                                            <p className={`${fontStyles.textFontStyle} ${colorTextHome} px-[2px]`}>
                                                {blog.description}
                                            </p>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                            <div className="pt-8 text-center">
                                <Link to="/blogs" className={`${fontStyles.textFontStyle} ${colorTextHome} underline`}>
                                    See more blogs
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <p className="py-12 text-gray-500">Tidak ada blog terbaru.</p>
                    )}
                </div>

                {/* Active Figures */}
                <div className="flex-1 pt-4 flex-col box-border w-full gap-2">
                    <div className="pl-4">
                        <h1 className={`${fontStyles.headerSectionFontStyle} ${colorTextHome}`}>
                            Active Figures
                        </h1>
                    </div>
                    {/* ... Konten untuk Active Figures bisa ditambahkan di sini ... */}
                </div>
            </div>

            <Footer />
        </div>
    );
}

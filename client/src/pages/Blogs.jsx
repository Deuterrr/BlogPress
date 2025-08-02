import { useEffect, useState } from "react";

import * as fontStyles from "../styles/fontStyles";
import { baseLayout } from '../styles/layout.js';

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

import { FetchStatus } from "../shared/constants/FetchStatus.js";
import HorizontalBlogsBuilder from "../shared/builders/HorizontalBlogsBuilder.jsx";
import SkeletonBlogs from "../shared/loaders/SkeletonBlogs";
import FetchError from  "../shared/messages/FetchError";
import EmptyBlogs from  "../shared/messages/EmptyBlogs";

const Announcement = ({ 
    fetchStatus, 
    blogs,
    loadingComponent,
    errorComponent,
    emptyComponent
}) => {
    return (
        <div className="flex flex-col pt-2 box-border w-full gap-6 min-h-80">
            <div className="flex flex-col gap-1 items-center">
                <h1 className={fontStyles.sectionTitle}>
                    ANNOUNCEMENT
                </h1>
                <div className="flex flex-col w-40 gap-1">
                    <div className="w-full border-b-2 border-(--dark-blue-soft)"></div>
                </div>
            </div>

            <HorizontalBlogsBuilder 
                fetchStatus={fetchStatus} 
                blogs={blogs} 
                loadingComponent={loadingComponent}
                errorComponent={errorComponent}
                emptyComponent={emptyComponent}
            />
        </div>
    );
}

const AllBlogs = ({ 
    fetchStatus, 
    blogs,
    loadingComponent,
    errorComponent,
    emptyComponent
}) => {
    return (
        <div className="flex flex-col pt-2 box-border w-full gap-6 min-h-80 my-10">
            <div className="flex flex-col gap-1 items-center">
                <h1 className={fontStyles.sectionTitle}>
                    ALL BLOGS
                </h1>
                <div className="flex flex-col w-40 gap-1">
                    <div className="w-full border-b-2 border-(--dark-blue-soft)"></div>
                </div>
            </div>

            <HorizontalBlogsBuilder 
                fetchStatus={fetchStatus} 
                blogs={blogs} 
                loadingComponent={loadingComponent}
                errorComponent={errorComponent}
                emptyComponent={emptyComponent}
            />
        </div>
    );
}

// ─── Main Page Component ─────────────────────────────────────────────
export default function Blogs() {
    const [fetchStatus, setFetchStatus] = useState(FetchStatus.IDLE);
    
    const [blogs, setBlogs] = useState([]);
    const fetchBlogs = async () => {
        setFetchStatus(FetchStatus.LOADING);
        try {
            const response = await fetch('http://127.0.0.1:5000/api/blogs');

            if (response.ok) {
                const data = await response.json();
                const sortedBlogs = [...data].sort((a, b) => {
                    const dateA = a.timestamps?.posted_at ? new Date(a.timestamps.posted_at) : 0;
                    const dateB = b.timestamps?.posted_at ? new Date(b.timestamps.posted_at) : 0;
                    return dateB - dateA;
                });
                setBlogs(sortedBlogs);

                // Simple logic to detect if the blogs is empty
                setFetchStatus(sortedBlogs.length === 0 ? FetchStatus.EMPTY : FetchStatus.SUCCESS);
            } else {
                setFetchStatus(FetchStatus.UNKNOWN_ERROR);
            }
        } catch (err) {
            console.error("Connection error:", err.message);
            setFetchStatus(FetchStatus.CONNECTION_ERROR);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);
    
    return (
        <div className={`${baseLayout}`}>
            <Navbar />
            <Announcement 
                fetchStatus={fetchStatus} 
                blogs={blogs}
                loadingComponent={SkeletonBlogs}
                errorComponent={FetchError}
                emptyComponent={EmptyBlogs}
            />
            <AllBlogs 
                fetchStatus={fetchStatus} 
                blogs={blogs}
                loadingComponent={SkeletonBlogs}
                errorComponent={FetchError}
                emptyComponent={EmptyBlogs}
            />
            <Footer />
        </div>
    );
}
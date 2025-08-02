import { useEffect, useState } from 'react';

import * as fontStyles from "../styles/fontStyles";
import { baseLayout } from '../styles/layout.js';

import Navbar from "../components/Navbar";
import Footer from '../components/Footer';

import HorizontalBlogsBuilder from '../shared/builders/HorizontalBlogsBuilder.jsx';
import { FetchStatus } from '../shared/constants/FetchStatus.js';
import SkeletonBlogs from "../shared/loaders/SkeletonBlogs";
import FetchError from  "../shared/messages/FetchError";
import EmptyBlogs from  "../shared/messages/EmptyBlogs";

const Announcement = () => {
    return (
        <div className="h-full flex ml-12 flex-col box-border gap-4">
            <div className="flex flex-col gap-3 bg-(--light-cream)">
                <div className="flex flex-col gap-[4px] pb-2 pt-3 bg-(--gold)">
                    <h1 className={fontStyles.sectionTitle}>
                        ANNOUNCEMENT
                    </h1>
                </div>
                <div className="flex flex-col box-border gap-2 min-h-140">
                    {/* Placeholder for announcement content */}
                </div>
            </div>
            <div className="flex flex-col gap-3 bg-(--light-blue)">
                <div className="flex flex-col gap-[4px] pt-3 pb-2 bg-(--gold)">
                    <h1 className={fontStyles.sectionTitle}>
                        FIGURE
                    </h1>
                </div>
                <div className="flex flex-col box-border gap-2 min-h-80">
                    {/* Placeholder for active figures content */}
                </div>
            </div>
        </div>
    );
};

const LatestBlogs = ({ 
    fetchStatus,
    blogs,
    loadingComponent,
    errorComponent,
    emptyComponent 
}) => {
    return (
        <div className="flex-1 basis-0 flex flex-col pt-3 box-border gap-2">
            <div className="flex flex-col gap-1 items-center">
                <h1 className={fontStyles.sectionTitle}>
                    LATEST
                </h1>
                <div className="flex flex-col w-40 gap-1">
                    <div className="w-full border-b-2 border-(--gold)"></div>
                </div>
            </div>

            {/* <HorizontalBlogsBuilder 
                fetchStatus={fetchStatus} 
                blogs={blogs} 
                loadingComponent={loadingComponent}
                errorComponent={errorComponent}
                emptyComponent={emptyComponent}
            /> */}
        </div>
    );
};

// ─── Main Page Component ─────────────────────────────────────────────
const Home = () => {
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
        <div className={baseLayout}>
            <Navbar />
            <div className="max-w-screen flex flex-row min-h-50">
                <div className="w-[380px] shrink-0">
                    <Announcement />
                </div>
                
                <div className="flex-1 min-w-0">    
                    <LatestBlogs 
                        fetchStatus={fetchStatus} 
                        blogs={blogs}
                        loadingComponent={SkeletonBlogs}
                        errorComponent={FetchError}
                        emptyComponent={EmptyBlogs}
                    />
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default Home;
// // src/hooks/useFetchBlogs.js
// import { useState, useEffect } from "react";
// import { FetchStatus } from "../shared/constants/FetchStatus";

// export function useFetchBlogs() {
//   const [blogs, setBlogs] = useState([]);
//   const [fetchStatus, setFetchStatus] = useState(FetchStatus.IDLE);

//   const fetchBlogs = async () => {
//     setFetchStatus(FetchStatus.LOADING);
//     try {
//       const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/blogs`);
//       if (response.ok) {
//         const data = await response.json();
//         const sortedBlogs = [...data].sort((a, b) => {
//           const dateA = a.timestamps?.posted_at ? new Date(a.timestamps.posted_at) : 0;
//           const dateB = b.timestamps?.posted_at ? new Date(b.timestamps.posted_at) : 0;
//           return dateB - dateA;
//         });

//         setBlogs(sortedBlogs);
//         setFetchStatus(sortedBlogs.length === 0 ? FetchStatus.EMPTY : FetchStatus.SUCCESS);
//       } else {
//         setFetchStatus(FetchStatus.UNKNOWN_ERROR);
//       }
//     } catch (err) {
//       console.error("Connection error:", err.message);
//       setFetchStatus(FetchStatus.CONNECTION_ERROR);
//     }
//   };

//   useEffect(() => {
//     fetchBlogs();
//   }, []);

//   return { blogs, fetchStatus, refetch: fetchBlogs };
// }

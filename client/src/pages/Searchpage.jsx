import { useState } from "react";
import SearchBar from "../components/SearchBar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function SearchPage() {
  const [results, setResults] = useState([]);

  return (
      <div className="flex flex-col w-full min-w-[320px] gap-6">
          <Navbar />
          <SearchBar onResults={setResults} />
          <div style={{ padding: "1rem" }}>
            {results.length === 0 && <p>No results found.</p>}
            {results.map((blog) => (
              <div key={blog._id} style={{ marginBottom: "20px" }}>
                <h3>{blog.title}</h3>
                <p>{blog.content}</p>
                <hr />
              </div>
            ))}
          </div>
          <Footer />
    </div>
  );
}

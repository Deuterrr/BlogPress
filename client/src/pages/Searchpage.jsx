import { useState } from "react";
import SearchBar from "../components/SearchBar";

export default function SearchPage() {
  const [results, setResults] = useState([]);

  return (
    <div>
      <h2 style={{ padding: "1rem" }}>Search Results</h2>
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
    </div>
  );
}

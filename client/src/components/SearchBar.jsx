import { useState } from "react";
import axios from "axios";

function SearchBar({ onResults }) {
  const [query, setQuery] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.get(`http://localhost:5000/api/search?query=${query}`);
      onResults(res.data);
    } catch (err) {
      console.error("Search error:", err);
    }
  };

  return (
    <form onSubmit={handleSearch} style={{ margin: "1rem" }}>
      <input
        type="text"
        placeholder="Search blogs..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ padding: "8px", width: "250px" }}
      />
      <button type="submit" style={{ padding: "8px" }}>Search</button>
    </form>
  );
}

export default SearchBar;

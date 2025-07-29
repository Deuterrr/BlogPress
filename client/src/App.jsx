import { Route, Routes } from 'react-router-dom';

import Home from "./pages/Home"
import Blogs from "./pages/Blogs"
import Profile from "./pages/Profile"
import Users from "./pages/Users"
import NotFound from "./pages/NotFound"
import SearchPage from "./pages/Searchpage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/blogs" element={<Blogs />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/users" element={<Users />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

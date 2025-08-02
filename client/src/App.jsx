import { Route, Routes } from 'react-router-dom';

import Home from "./pages/Home"
import Blogs from "./pages/Blogs"
import About from "./pages/About"
import Profile from "./pages/Profile"
import Users from "./pages/Users"
import NotFound from "./pages/NotFound"
import SearchPage from "./pages/Searchpage";
import GetStartedPage from "./pages/GetStarted";
import Login from './pages/Login';
import Register from './pages/Register';
import CreatePost from './pages/CreatePost';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/blogs" element={<Blogs />} />
      <Route path="/about" element={<About />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/users" element={<Users />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/getstarted" element={<GetStartedPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/create-post" element={<CreatePost />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

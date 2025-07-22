import pkg from "react-router-dom"
const { Route, Routes } = pkg;

import "./App.css"

import Home from "./pages/Home"
import Blogs from "./pages/Blogs"
import Profile from "./pages/Profile"
import Users from "./pages/Users"
import About from "./pages/About"
import NotFound from "./pages/NotFound"


export default function App() {
  return (
    <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/users" element={<Users />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
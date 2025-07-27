import Footer from "../components/Footer.jsx";
import Navbar from "../components/Navbar.jsx";

export default function Profile() {
    return (
        <div className="flex flex-col w-screen max-w-screen">
            <Navbar />
            <p>Profile</p>
            <Footer />
        </div>
    );
}
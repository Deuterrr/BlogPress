import Footer from "../components/Footer.jsx";
import Navbar from "../components/Navbar.jsx";

export default function Profile() {
    return (
        <div className="flex flex-col w-full min-w-[320px] gap-6">
            <Navbar />
            <Footer />
        </div>
    );
}
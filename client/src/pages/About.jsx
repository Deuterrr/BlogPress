import pkg from "react-router-dom";
const { Link } = pkg;

export default function About() {
    return (
        <div className="">
            <h1>About Page</h1>
            <nav>
                <Link to="/">Home</Link>
            </nav>
            <p>This is the About page.</p>
        </div>
    );
}
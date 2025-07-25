import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="">
            <h1>404 - Page Not Found</h1>
            <nav>
                <Link to="/">Go Back Home</Link>
            </nav>
        </div>
    );
}
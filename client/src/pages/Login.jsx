import { useEffect, useState } from "react";

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://127.0.0.1:5000/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('token', data.access_token);
                alert('Login successful!');
            } else {
                alert(`Login failed: ${data.msg}`);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Unable to connect to the server.');
        }
    };

    return (
        <div className="w-full max-w-md p-8 bg-gray-800 rounded-2xl shadow-lg transform transition-all duration-300">
            <h2 className="text-3xl font-bold text-white text-center mb-8">Login</h2>
            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full p-3 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                        placeholder="Enter your email"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full p-3 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                        placeholder="Enter your password"
                    />
                </div>
                <button
                    type="button"
                    onClick={handleSubmit}
                    className="w-full p-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                >
                    Login
                </button>
            </div>
            <p className="text-center text-gray-400 text-sm mt-6">
                Don't have an account? <a href="#" className="text-blue-400 hover:underline">Sign up</a>
            </p>
        </div>
    );
};

export default Login;
import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom'; // Uncomment untuk redirect setelah berhasil

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    // const navigate = useNavigate(); // Uncomment untuk redirect

    const handleSubmit = async (e) => {
        e.preventDefault(); // Mencegah form dari refresh halaman

        try {
            const response = await fetch('http://127.0.0.1:5000/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                alert('Registrasi berhasil! Silakan login.');
                // navigate('/login'); // Uncomment untuk redirect ke halaman login
            } else {
                alert(`Registrasi gagal: ${data.msg}`);
            }
        } catch (error) {
            console.error('Terjadi kesalahan:', error);
            alert('Tidak dapat terhubung ke server.');
        }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '400px', margin: 'auto' }}>
            <h2>Register Akun Baru</h2>
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1rem' }}>
                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{ width: '100%', padding: '0.5rem' }}
                    />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{ width: '100%', padding: '0.5rem' }}
                    />
                </div>
                <button type="submit" style={{ padding: '0.5rem 1rem' }}>Register</button>
            </form>
        </div>
    );
};

export default Register;
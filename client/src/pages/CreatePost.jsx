import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const CreatePost = () => {
    // State untuk data form
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [content, setContent] = useState('');
    const [imageFile, setImageFile] = useState(null); // <-- State baru untuk file gambar

    // State untuk tags
    const [availableTags, setAvailableTags] = useState([]);
    const [selectedTags, setSelectedTags] = useState(new Set());

    // State untuk UI
    const [isLoading, setIsLoading] = useState(false); // <-- State untuk loading
    const navigate = useNavigate();

    // Mengambil daftar tag dari API saat komponen dimuat
    useEffect(() => {
        const fetchTags = async () => {
            try {
                const response = await fetch('http://127.0.0.1:5000/api/tags');
                if (response.ok) {
                    const data = await response.json();
                    setAvailableTags(data);
                }
            } catch (error) {
                console.error("Gagal mengambil tags:", error);
            }
        };
        fetchTags();
    }, []);

    // Fungsi untuk menangani perubahan pada checkbox tag
    const handleTagChange = (tagName) => {
        const newSelectedTags = new Set(selectedTags);
        if (newSelectedTags.has(tagName)) {
            newSelectedTags.delete(tagName);
        } else {
            newSelectedTags.add(tagName);
        }
        setSelectedTags(newSelectedTags);
    };

    // Fungsi utama yang dijalankan saat form disubmit
    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Anda harus login!');
            navigate('/login');
            return;
        }

        setIsLoading(true); // Mulai loading

        let imageUrl = ""; // Variabel untuk menyimpan URL gambar dari Cloudinary

        // --- LANGKAH 1: UPLOAD GAMBAR JIKA ADA ---
        if (imageFile) {
            const formData = new FormData();
            formData.append('image', imageFile);

            try {
                const imageResponse = await fetch('http://127.0.0.1:5000/api/upload-image', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: formData, // Kirim sebagai FormData, bukan JSON
                });

                if (!imageResponse.ok) {
                    throw new Error('Upload gambar gagal');
                }

                const imageData = await imageResponse.json();
                imageUrl = imageData.secure_url; // Simpan URL gambar

            } catch (error) {
                console.error('Error uploading image:', error);
                alert('Gagal meng-upload gambar. Silakan coba lagi.');
                setIsLoading(false); // Hentikan loading
                return; // Hentikan proses jika upload gambar gagal
            }
        }

        // --- LANGKAH 2: KIRIM DATA POSTINGAN KE DATABASE ---
        const postData = {
            title,
            description,
            content,
            tags: Array.from(selectedTags),
            image: imageUrl, // Gunakan URL dari Cloudinary
        };

        try {
            const postResponse = await fetch('http://127.0.0.1:5000/api/blogs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(postData),
            });

            if (postResponse.ok) {
                alert('Postingan berhasil dibuat!');
                navigate('/');
            } else {
                const errorData = await postResponse.json();
                alert(`Gagal membuat postingan: ${errorData.msg}`);
            }
        } catch (error) {
            console.error('Error creating post:', error);
            alert('Tidak dapat terhubung ke server untuk membuat postingan.');
        } finally {
            setIsLoading(false); // Hentikan loading, baik berhasil maupun gagal
        }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '600px', margin: 'auto' }}>
            <h2>Buat Postingan Baru</h2>
            <form onSubmit={handleSubmit}>
                {/* Input Judul */}
                <div style={{ marginBottom: '1rem' }}>
                    <label>Judul</label>
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ width: '100%', padding: '0.5rem' }}/>
                </div>
                {/* Input Deskripsi */}
                <div style={{ marginBottom: '1rem' }}>
                    <label>Deskripsi Singkat</label>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows="3" style={{ width: '100%', padding: '0.5rem' }}/>
                </div>
                {/* Input Konten */}
                <div style={{ marginBottom: '1rem' }}>
                    <label>Konten Lengkap</label>
                    <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows="10" style={{ width: '100%', padding: '0.5rem' }}/>
                </div>

                {/* --- INPUT FILE GAMBAR BARU --- */}
                <div style={{ marginBottom: '1rem' }}>
                    <label>Gambar Unggulan</label>
                    <input
                        type="file"
                        accept="image/png, image/jpeg, image/gif"
                        onChange={(e) => setImageFile(e.target.files[0])}
                        style={{ width: '100%', padding: '0.5rem' }}
                    />
                </div>

                {/* Pilihan Tags */}
                <div style={{ marginBottom: '1rem' }}>
                    <label>Tags</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        {availableTags.map(tag => (
                            <div key={tag._id}>
                                <input type="checkbox" id={tag.name} checked={selectedTags.has(tag.name)} onChange={() => handleTagChange(tag.name)} />
                                <label htmlFor={tag.name} style={{ marginLeft: '5px' }}>{tag.name}</label>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tombol Submit */}
                <button type="submit" disabled={isLoading} style={{ padding: '0.5rem 1rem' }}>
                    {isLoading ? 'Memproses...' : 'Publish'}
                </button>
            </form>
        </div>
    );
};

export default CreatePost;

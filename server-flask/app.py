from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
import os
from dotenv import load_dotenv
from flask_bcrypt import Bcrypt
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required, JWTManager
import datetime
import cloudinary
import cloudinary.uploader
import cloudinary.api

# =======================================================
# INITIALIZATION & CONFIGURATION
# =======================================================
load_dotenv()

app = Flask(__name__)
CORS(app)

bcrypt = Bcrypt(app)

app.config["JWT_SECRET_KEY"] = os.getenv('JWT_SECRET_KEY')
jwt = JWTManager(app)

cloudinary.config(secure=True)

MONGO_URI = os.getenv('MONGO_URI')
client = MongoClient(MONGO_URI)
db = client['blogpressdb']

blogs_collection = db['blogs']
users_collection = db['users']
tags_collection = db['tags']

# =======================================================
# AUTHENTICATION & USER ROUTES
# =======================================================
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"msg": "Email dan password dibutuhkan"}), 400
    if users_collection.find_one({"email": email}):
        return jsonify({"msg": "Email sudah terdaftar"}), 409

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    users_collection.insert_one({"email": email, "password": hashed_password})
    return jsonify({"msg": "User berhasil dibuat"}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    user = users_collection.find_one({"email": email})
    if user and bcrypt.check_password_hash(user['password'], password):
        access_token = create_access_token(identity=email)
        return jsonify(access_token=access_token)

    return jsonify({"msg": "Email atau password salah"}), 401

@app.route('/api/profile')
@jwt_required() 
def my_profile():
    current_user_email = get_jwt_identity()
    # Mengambil data user tanpa field password
    user = users_collection.find_one({"email": current_user_email}, {"password": 0})
    
    if not user:
        return jsonify({"msg": "User tidak ditemukan"}), 404
        
    user['_id'] = str(user['_id'])
    return jsonify(logged_in_as=user), 200

# =======================================================
# IMAGE UPLOAD ROUTE
# =======================================================
@app.route('/api/upload-image', methods=['POST'])
@jwt_required()
def upload_image():
    if 'image' not in request.files:
        return jsonify({"msg": "Tidak ada file gambar"}), 400

    file_to_upload = request.files['image']

    try:
        # Upload file ke Cloudinary
        upload_result = cloudinary.uploader.upload(file_to_upload)
        # Kirim kembali URL aman dari gambar yang di-upload
        return jsonify({"secure_url": upload_result['secure_url']})
    except Exception as e:
        return jsonify({"msg": str(e)}), 500

# =======================================================
# TAGS ROUTE
# =======================================================
@app.route('/api/tags')
def get_tags():
    all_tags = []
    for tag in tags_collection.find({}):
        tag['_id'] = str(tag['_id'])
        all_tags.append(tag)
    return jsonify(all_tags)

# =======================================================
# BLOG & SEARCH ROUTES
# =======================================================
@app.route('/api/blogs')
def get_blogs():
    blogs = []
    # Hanya ambil blog yang tidak di-soft delete
    for blog in blogs_collection.find({"timestamps.deleted_at": None}):
        blog['_id'] = str(blog['_id'])
        # Konversi timestamps ke string agar bisa di-serialize JSON
        if 'timestamps' in blog:
            for key, value in blog['timestamps'].items():
                if isinstance(value, datetime.datetime):
                    blog['timestamps'][key] = value.isoformat()
        blogs.append(blog)
    return jsonify(blogs)

@app.route('/api/search')
def search_blogs():
    query = request.args.get('query', '')
    if not query:
        return jsonify([])

    search_filter = {
        "timestamps.deleted_at": None, 
        "$or": [
            {"title": {"$regex": query, "$options": "i"}},
            {"content": {"$regex": query, "$options": "i"}},
            {"description": {"$regex": query, "$options": "i"}}
        ]
    }
    results = []
    for blog in blogs_collection.find(search_filter):
        blog['_id'] = str(blog['_id'])
        if 'timestamps' in blog:
            for key, value in blog['timestamps'].items():
                if isinstance(value, datetime.datetime):
                    blog['timestamps'][key] = value.isoformat()
        results.append(blog)
    return jsonify(results)

# =======================================================
# BLOG CRUD ROUTES
# =======================================================
@app.route('/api/blogs', methods=['POST'])
@jwt_required()
def create_blog():
    current_user_email = get_jwt_identity()
    data = request.get_json()
    
    new_blog = {
        "title": data.get('title'),
        "description": data.get('description'),
        "content": data.get('content'),
        "image": data.get('image', ''),
        "tags": data.get('tags', []),
        "author": current_user_email,
        "timestamps": {
            "posted_at": datetime.datetime.now(datetime.timezone.utc),
            "edited_at": datetime.datetime.now(datetime.timezone.utc),
            "deleted_at": None
        }
    }
    
    if not new_blog["title"] or not new_blog["content"]:
        return jsonify({"msg": "Judul dan konten tidak boleh kosong"}), 400

    result = blogs_collection.insert_one(new_blog)
    return jsonify({"msg": "Blog berhasil dibuat", "id": str(result.inserted_id)}), 201

@app.route('/api/blogs/<blog_id>')
def get_single_blog(blog_id):
    try:
        # Hanya ambil jika tidak di-soft delete
        blog = blogs_collection.find_one({"_id": ObjectId(blog_id), "timestamps.deleted_at": None})
        if blog:
            blog['_id'] = str(blog['_id'])
            if 'timestamps' in blog:
                for key, value in blog['timestamps'].items():
                    if isinstance(value, datetime.datetime):
                        blog['timestamps'][key] = value.isoformat()
            return jsonify(blog)
        else:
            return jsonify({"msg": "Blog tidak ditemukan"}), 404
    except Exception:
        return jsonify({"msg": "ID blog tidak valid"}), 400

@app.route('/api/blogs/<blog_id>', methods=['PUT'])
@jwt_required()
def update_blog(blog_id):
    current_user_email = get_jwt_identity()
    
    try:
        blog = blogs_collection.find_one({"_id": ObjectId(blog_id), "timestamps.deleted_at": None})
    except Exception:
        return jsonify({"msg": "ID blog tidak valid"}), 400

    if not blog or blog.get('author') != current_user_email:
        return jsonify({"msg": "Aksi tidak diizinkan"}), 403

    data = request.get_json()
    update_data = {
        "title": data.get('title'),
        "description": data.get('description'),
        "content": data.get('content'),
        "image": data.get('image'),
        "tags": data.get('tags'),
        "timestamps.edited_at": datetime.datetime.now(datetime.timezone.utc)
    }
    blogs_collection.update_one({"_id": ObjectId(blog_id)}, {"$set": update_data})
    return jsonify({"msg": "Blog berhasil diperbarui"})

@app.route('/api/blogs/<blog_id>', methods=['DELETE'])
@jwt_required()
def delete_blog(blog_id):
    current_user_email = get_jwt_identity()
    
    try:
        blog = blogs_collection.find_one({"_id": ObjectId(blog_id), "timestamps.deleted_at": None})
    except Exception:
        return jsonify({"msg": "ID blog tidak valid"}), 400

    if not blog or blog.get('author') != current_user_email:
        return jsonify({"msg": "Aksi tidak diizinkan"}), 403

    # Lakukan soft delete
    blogs_collection.update_one(
        {"_id": ObjectId(blog_id)},
        {"$set": {"timestamps.deleted_at": datetime.datetime.now(datetime.timezone.utc)}}
    )
    return jsonify({"msg": "Blog berhasil dihapus"})

# =======================================================
# RUN APPLICATION
# =======================================================
if __name__ == '__main__':
    app.run(debug=True)

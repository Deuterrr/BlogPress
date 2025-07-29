from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
import os
from dotenv import load_dotenv
from flask_bcrypt import Bcrypt
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required, JWTManager

load_dotenv()

app = Flask(__name__)
CORS(app)

bcrypt = Bcrypt(app)
app.config["JWT_SECRET_KEY"] = os.getenv('JWT_SECRET_KEY')
jwt = JWTManager(app)

MONGO_URI = os.getenv('MONGO_URI')
client = MongoClient(MONGO_URI)
db = client['blogpressdb']
blogs_collection = db['blogs']
users_collection = db['users']

# log regist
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

@app.route('/api/blogs')
def get_blogs():
    blogs = []
    for blog in blogs_collection.find({}):
        blog['_id'] = str(blog['_id'])
        blogs.append(blog)
    return jsonify(blogs)

@app.route('/api/search')
def search_blogs():
    query = request.args.get('query', '')
    if not query:
        return jsonify([])

    results = []
    for blog in blogs_collection.find({
        "$or": [
            {"title": {"$regex": query, "$options": "i"}},
            {"content": {"$regex": query, "$options": "i"}}
        ]
    }):
        blog['_id'] = str(blog['_id'])
        results.append(blog)
    return jsonify(results)

# ini untuk route yang buat user kalau udh login yeeeeeee jadi harus pake token baru bisa akses
@app.route('/api/profile')
@jwt_required() 
def my_profile():
    current_user_email = get_jwt_identity()
    user = users_collection.find_one({"email": current_user_email}, {"password": 0})
    
    if not user:
        return jsonify({"msg": "User tidak ditemukan"}), 404
        
    user['_id'] = str(user['_id'])
    return jsonify(logged_in_as=user), 200


if __name__ == '__main__':
    app.run(debug=True)
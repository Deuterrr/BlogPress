from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# MongoDB Connection
MONGO_URI = os.getenv('MONGO_URI')
client = MongoClient(MONGO_URI)
db = client['blogpressdb']
blogs_collection = db['blogs']

# Route to get all blogs
@app.route('/api/blogs')
def get_blogs():
    blogs = []
    for blog in blogs_collection.find({}):
        blog['_id'] = str(blog['_id'])
        blogs.append(blog)
    return jsonify(blogs)

# Search route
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

if __name__ == '__main__':
    app.run(debug=True)

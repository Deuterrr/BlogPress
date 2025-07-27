from flask import Flask, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

MONGO_URI = os.getenv('MONGO_URI')
client = MongoClient(MONGO_URI)
db = client['blogpressdb']
blogs_collection = db['blogs']

@app.route('/api/blogs')
def get_blogs():
    blogs = []
    for blog in blogs_collection.find({}):
        blog['_id'] = str(blog['_id'])
        blogs.append(blog)
    
    return jsonify(blogs)

if __name__ == '__main__':
    app.run(debug=True)
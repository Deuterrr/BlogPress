from flask import Flask, jsonify
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)

@app.route('/api/blogs')
def get_blogs():
    file_path = os.path.join(os.path.dirname(__file__), 'blogs.json')   #'blogs.json' is hardcoded dummy data.
    with open(file_path, 'r') as f:
        blogs = json.load(f)
    return jsonify(blogs)

if __name__ == '__main__':
    app.run(debug=True)
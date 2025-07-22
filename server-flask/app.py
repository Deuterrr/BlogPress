from flask import Flask, Response, send_from_directory
import os
from pathlib import Path
import requests

app = Flask(__name__)

BASE_DIR = Path(__file__).resolve().parent
CLIENT_DIR = BASE_DIR.parent / "client"

@app.route("/src/<path:filename>")
def serve_static(filename):
    return send_from_directory(CLIENT_DIR / "src", filename)

@app.route("/<path:path>", methods=["GET"])
@app.route("/", defaults={"path": ""})
def serve(path):
    try:
        # Read index.html from client directory
        template_path = CLIENT_DIR / "index.html"
        template = template_path.read_text(encoding="utf-8")

        # Proxy to Vite for SSR rendering
        vite_url = f"http://localhost:5173/{path}"
        response = requests.get(vite_url)
        app_html = response.text

        # Inject the app-rendered HTML into the template
        final_html = template.replace("<!--ssr-outlet-->", app_html)

        return Response(final_html, mimetype="text/html")
    except Exception as e:
        return str(e), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=3000, debug=True)
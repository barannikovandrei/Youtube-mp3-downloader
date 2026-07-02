#!/usr/bin/env python3
"""Serveur local pour l'extension Chrome YouTube MP3 Downloader."""

import io
import tempfile
from pathlib import Path

from flask import Flask, jsonify, request, send_file
from werkzeug.exceptions import BadRequest

from downloader import download_mp3, get_ffmpeg_path

app = Flask(__name__)
FFMPEG_PATH = get_ffmpeg_path()


@app.get("/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/download")
def download():
    url = request.args.get("url", "").strip()
    if not url:
        raise BadRequest("URL manquante.")

    with tempfile.TemporaryDirectory() as temp_dir:
        mp3_path = download_mp3(url, Path(temp_dir), FFMPEG_PATH)
        mp3_data = mp3_path.read_bytes()
        filename = mp3_path.name

    return send_file(
        io.BytesIO(mp3_data),
        mimetype="audio/mpeg",
        as_attachment=True,
        download_name=filename,
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8765, debug=False)

#!/usr/bin/env python3
"""
Simple HTTP server to serve generated slide images locally.
n8n needs public URLs to upload to Instagram Graph API.
Run this + ngrok to expose images.
"""
import http.server
import socketserver
import os
from pathlib import Path

PORT = 8765
ROOT = Path(__file__).parent.parent  # instagramauto/

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def log_message(self, fmt, *args):
        print(f"[serve] {fmt % args}")

def main():
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print(f"Serving instagramauto/ at http://localhost:{PORT}")
        print(f"Images accessible at http://localhost:{PORT}/output/post_01/slide_1.png")
        print("Press Ctrl+C to stop.")
        httpd.serve_forever()

if __name__ == "__main__":
    main()

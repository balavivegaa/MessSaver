"""Lightweight local development server for MessSaver."""

import http.server
import os
import socketserver
import webbrowser
from functools import partial

PORT = 8000
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        print(f"[MessSaver] {self.address_string()} - {format % args}")


def main():
    handler = partial(QuietHandler, directory=ROOT_DIR)
    with socketserver.TCPServer(("127.0.0.1", PORT), handler) as httpd:
        url = f"http://127.0.0.1:{PORT}/"
        print(f"MessSaver running at {url} (Ctrl+C to stop)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down MessSaver server.")


if __name__ == "__main__":
    main()

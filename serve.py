import http.server
import socketserver
import os
import sys

PORT = 8088

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Enable CORS and Cross-Origin isolation for WebGPU / SharedArrayBuffer
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        self.send_header('Access-Control-Allow-Origin', '*')
        # Prevent aggressive browser caching during development
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        super().end_headers()

    def do_POST(self):
        if self.path == '/save-glb':
            length = int(self.headers.get('Content-Length', 0))
            data = self.rfile.read(length)
            dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'models', 'character.glb')
            with open(dest, 'wb') as f:
                f.write(data)
            print(f"✅ Successfully wrote {len(data)} bytes to character.glb!")
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(b'OK')
            return
        if self.path == '/log':
            length = int(self.headers.get('Content-Length', 0))
            data = self.rfile.read(length).decode('utf-8', errors='ignore')
            with open('client_logs.txt', 'a', encoding='utf-8') as f:
                f.write(data + '\n')
            print(f"[CLIENT LOG] {data}", flush=True)
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(b'OK')
            return
        if self.path == '/save-dancer-glb':
            length = int(self.headers.get('Content-Length', 0))
            data = self.rfile.read(length)
            dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'models', 'character_dancer.glb')
            with open(dest, 'wb') as f:
                f.write(data)
            print(f"✅ Successfully wrote {len(data)} bytes to character_dancer.glb!")
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(b'OK')
            return
        self.send_error(404, "Not Found")

class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    daemon_threads = True
    allow_reuse_address = True

def main():
    web_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(web_dir)
    socketserver.TCPServer.allow_reuse_address = True
    
    with ThreadingTCPServer(("", PORT), CustomHandler) as httpd:
        print(f"🐚 PyGrassReal SangThong Server running at: http://localhost:{PORT}")
        print(f"📂 Serving directory: {web_dir}")
        print("Press Ctrl+C to stop.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")
            httpd.server_close()

if __name__ == "__main__":
    main()

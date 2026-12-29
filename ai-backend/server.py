"""Server HTTP opsional untuk menjalankan ai-backend secara terpisah (port 8001).

Jalankan:
    python ai-backend/server.py
"""
from __future__ import annotations

import hmac
import json
import os
from http.server import BaseHTTPRequestHandler, HTTPServer

from bridge import run_analysis


class NexusAgentHandler(BaseHTTPRequestHandler):
    def _send_json(self, code: int, data: dict) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        if self.path == "/health":
            self._send_json(200, {"ok": True, "service": "nexus-ai-backend"})
            return
        self._send_json(404, {"error": "Endpoint tidak ditemukan"})

    def do_POST(self) -> None:
        if self.path != "/run":
            self._send_json(404, {"error": "Endpoint tidak ditemukan"})
            return

        expected_secret = os.environ.get("AI_BACKEND_SECRET", "").strip()
        if expected_secret:
            provided = self.headers.get("X-AI-Backend-Secret", "")
            if not hmac.compare_digest(provided, expected_secret):
                self._send_json(401, {"error": "Unauthorized AI backend request"})
                return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length > 200_000:
                self._send_json(413, {"error": "Payload terlalu besar"})
                return
            raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
            payload = json.loads(raw)
            result = run_analysis(payload)
            status = 400 if "error" in result else 200
            self._send_json(status, result)
        except Exception as exc:
            self._send_json(500, {"error": str(exc)})

    def log_message(self, format: str, *args) -> None:
        print(f"[ai-backend] {format % args}")


def main() -> None:
    port = int(os.environ.get("PORT", os.environ.get("AI_BACKEND_PORT", "8001")))
    server = HTTPServer(("0.0.0.0", port), NexusAgentHandler)
    print(f"NEXUS AI Backend berjalan di http://0.0.0.0:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()

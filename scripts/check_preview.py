"""Return 0 for an existing GeoSentinel service, 10 for a free port, or 1 on error."""

import http.client
import json
import socket
import sys
import time
from contextlib import closing


def check_preview(service: str, port: int) -> int:
    host = "127.0.0.1"
    url = f"http://{host}:{port}"
    deadline = time.monotonic() + 6
    while True:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
            if sys.platform == "win32":
                probe.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
            try:
                probe.bind((host, port))
                return 10
            except OSError:
                pass

        # The reload server can reserve its port before FastAPI answers requests.
        with closing(http.client.HTTPConnection(host, port, timeout=1)) as connection:
            try:
                connection.request("GET", "/status" if service == "backend" else "/")
                response = connection.getresponse()
                body = response.read(16384)
                if response.status == 200:
                    if service == "backend":
                        matches = json.loads(body) == {"text": "Connection Successful"}
                    else:
                        matches = b"<title>GeoSentinel" in body and b"/@vite/client" in body
                    if matches:
                        print(f"GeoSentinel {service} is already running at {url}.")
                        return 0
                break
            except (OSError, http.client.HTTPException, ValueError):
                pass

        if time.monotonic() >= deadline:
            break
        time.sleep(0.25)

    print(f"Cannot start the {service}. Port {port} is unavailable and GeoSentinel did not respond at {url}.")
    print(f"To check which process is using the port, run: netstat -ano | findstr :{port}")
    return 1


if __name__ == "__main__":
    sys.exit(check_preview(sys.argv[1], int(sys.argv[2])))

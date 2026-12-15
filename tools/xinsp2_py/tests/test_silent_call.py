"""A command may be silent for longer than the client's timeout (a long compile): that is
not a lost connection."""
import base64
import hashlib
import json
import re
import socket
import threading
import time

from xinsp2.client import Client


def _recv(s, n):
    out = b""
    while len(out) < n:
        out += s.recv(n - len(out))
    return out


def _send(s, obj):
    data = json.dumps(obj).encode()
    s.sendall(bytes([0x81, len(data)]) + data)


def _serve(listener, silence):
    s, _ = listener.accept()
    req = b""
    while b"\r\n\r\n" not in req:
        req += s.recv(4096)
    key = re.search(rb"Sec-WebSocket-Key: (\S+)", req, re.I).group(1)
    accept = base64.b64encode(hashlib.sha1(key + b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest())
    s.sendall(b"HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
              b"Sec-WebSocket-Accept: " + accept + b"\r\n\r\n")
    _send(s, {"type": "event", "name": "hello", "data": {}})
    n = _recv(s, 2)[1] & 0x7F
    mask, body = _recv(s, 4), _recv(s, n)
    cmd = json.loads(bytes(b ^ mask[i % 4] for i, b in enumerate(body)))
    time.sleep(silence)
    _send(s, {"type": "rsp", "id": cmd["id"], "ok": True, "data": {"done": 1}})
    s.recv(16)


def test_silence_is_not_a_lost_connection():
    with socket.create_server(("127.0.0.1", 0)) as listener:
        threading.Thread(target=_serve, args=(listener, 1.5), daemon=True).start()
        c = Client(f"ws://127.0.0.1:{listener.getsockname()[1]}/", timeout=0.5)
        c.connect()
        try:
            assert c.call("x", timeout=10) == {"done": 1}
        finally:
            c.close()

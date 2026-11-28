#!/usr/bin/env python3
"""Static server for the live preview: no caching + optional path aliases.

    python3 serve_nocache.py [port] [root] [--alias /spiral=/abs/path ...]

Aliases let one tunnel host serve several builds:
    /          -> root
    /spiral/   -> the aliased directory
"""
import functools
import http.server
import os
import socketserver
import sys


def build_aliases(argv):
    aliases, rest, i = {}, [], 0
    while i < len(argv):
        if argv[i] == "--alias" and i + 1 < len(argv):
            spec = argv[i + 1]
            if "=" in spec:
                prefix, target = spec.split("=", 1)
                aliases[prefix.rstrip("/")] = target
            i += 2
            continue
        rest.append(argv[i])
        i += 1
    return aliases, rest


class Handler(http.server.SimpleHTTPRequestHandler):
    aliases: dict = {}

    def translate_path(self, path):
        clean = path.split("?", 1)[0].split("#", 1)[0]
        for prefix, target in self.aliases.items():
            if clean == prefix or clean.startswith(prefix + "/"):
                rest = clean[len(prefix):].lstrip("/")
                return os.path.join(target, *[p for p in rest.split("/") if p])
        return super().translate_path(path)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, *args):
        pass  # keep the journal clean


def main() -> None:
    aliases, rest = build_aliases(sys.argv[1:])
    port = int(rest[0]) if rest else 8123
    root = rest[1] if len(rest) > 1 else os.path.dirname(os.path.abspath(__file__))
    Handler.aliases = aliases
    handler = functools.partial(Handler, directory=root)
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", port), handler) as httpd:
        print(f"serving {root} on 127.0.0.1:{port} aliases={aliases}")
        httpd.serve_forever()


if __name__ == "__main__":
    main()

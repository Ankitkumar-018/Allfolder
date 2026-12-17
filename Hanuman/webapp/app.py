import os
import re
import subprocess
import sys
import threading
from pathlib import Path

from flask import Flask, jsonify, render_template, request

BASE = Path(__file__).resolve().parent
DOWNLOADS = BASE.parent / "downloads"
INSTALOADER = str(Path(sys.executable).parent / "instaloader")

app = Flask(__name__)

state = {"running": False, "username": None, "log": [], "proc": None, "done": False}
lock = threading.Lock()


def clean_username(raw: str) -> str:
    raw = raw.strip()
    m = re.search(r"instagram\.com/([A-Za-z0-9._]+)", raw)
    if m:
        raw = m.group(1)
    return raw.lstrip("@").strip("/")


def run_download(username: str, browser: str):
    DOWNLOADS.mkdir(exist_ok=True)
    cmd = [
        INSTALOADER,
        "--load-cookies", browser,
        "--dirname-pattern", str(DOWNLOADS / "{target}"),
        "--fast-update",          # skip already-downloaded posts, so re-running resumes
        "--no-compress-json",
        "--post-metadata-txt={caption}",  # save each caption as a .txt next to the media
        username,
    ]
    with lock:
        state.update(running=True, done=False, username=username, log=[f"$ downloading @{username} ..."])
    try:
        proc = subprocess.Popen(
            cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1
        )
        with lock:
            state["proc"] = proc
        for line in proc.stdout:
            line = line.rstrip()
            if line:
                with lock:
                    state["log"].append(line)
                    state["log"] = state["log"][-400:]
        proc.wait()
        with lock:
            state["log"].append(f"Finished (exit code {proc.returncode}). Files: {DOWNLOADS / username}")
    except Exception as e:  # noqa: BLE001
        with lock:
            state["log"].append(f"Error: {e}")
    finally:
        with lock:
            state.update(running=False, done=True, proc=None)


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/start")
def start():
    data = request.get_json(force=True)
    username = clean_username(data.get("username", ""))
    browser = data.get("browser", "chrome")
    if not re.fullmatch(r"[A-Za-z0-9._]{1,30}", username):
        return jsonify(error="Enter a valid Instagram username or profile link."), 400
    if browser not in {"chrome", "firefox", "safari", "edge", "brave"}:
        return jsonify(error="Unsupported browser."), 400
    with lock:
        if state["running"]:
            return jsonify(error="A download is already running."), 409
    threading.Thread(target=run_download, args=(username, browser), daemon=True).start()
    return jsonify(ok=True, username=username)


@app.post("/stop")
def stop():
    with lock:
        proc = state["proc"]
    if proc:
        proc.terminate()
    return jsonify(ok=True)


@app.get("/status")
def status():
    with lock:
        user = state["username"]
        files = 0
        if user and (DOWNLOADS / user).exists():
            files = sum(
                1 for p in (DOWNLOADS / user).iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".mp4", ".png", ".webp"}
            )
        return jsonify(
            running=state["running"], done=state["done"], username=user,
            log=state["log"][-80:], files=files, folder=str(DOWNLOADS / user) if user else None,
        )


@app.post("/open-folder")
def open_folder():
    with lock:
        user = state["username"]
    target = DOWNLOADS / user if user else DOWNLOADS
    target.mkdir(parents=True, exist_ok=True)
    subprocess.run(["open", str(target)])
    return jsonify(ok=True)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5055)

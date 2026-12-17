"""FFmpeg-based cinematic slideshow renderer.

One FFmpeg process per folder. Each image becomes a zoompan clip, clips are
chained with xfade so transitions OVERLAP (total length never grows).
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import tempfile
import threading
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable

from image_utils import OVERSAMPLE, prepare_image

EFFECTS = {
    "zoom_in": "Slow Zoom In",
    "zoom_out": "Slow Zoom Out",
    "pan_h": "Horizontal Pan (left → right)",
    "pan_v": "Vertical Pan (bottom → top)",
    "diag_in": "Diagonal Drift (zoom + corner to corner)",
    "ease_in": "Smooth Ease Zoom (slow start/end)",
    "sway": "Breathing Sway (gentle handheld float)",
    "reveal": "Pull-back Reveal (top close-up → full)",
}
AUTO_ORDER = ["zoom_in", "diag_in", "pan_h", "ease_in", "reveal", "sway", "zoom_out", "pan_v"]

TRANSITIONS = {
    "fade": "Crossfade",
    "dissolve": "Dissolve",
    "fadewhite": "Divine light flash (via white)",
    "circleopen": "Circle open (radial reveal)",
    "smoothleft": "Smooth slide",
    "mix": "Mix (cycle through all)",
}
MIX_ORDER = ["fade", "fadewhite", "dissolve", "circleopen", "smoothleft"]
ZOOM_MAX = 1.10
PAN_ZOOM = 1.12  # pans need crop headroom

# Global guard: only one render job at a time (prevents duplicate jobs).
RENDER_LOCK = threading.Lock()


class RenderError(RuntimeError):
    pass


@dataclass
class Settings:
    width: int = 1080
    height: int = 1920
    fps: int = 30
    duration: float = 30.0
    transition: float = 0.5
    effect: str = "auto"          # "auto" or a key of EFFECTS
    blur_background: bool = False
    encoder: str = "libx264"      # or "h264_videotoolbox"
    transition_style: str = "fade"  # key of TRANSITIONS
    grade: bool = False           # vignette + warm tone + fine film grain


@dataclass
class Result:
    path: Path
    checks: dict = field(default_factory=dict)


# ----------------------------------------------------------------- tools
def find_tool(name: str) -> str:
    p = shutil.which(name)
    if not p:
        for d in ("/opt/homebrew/bin", "/usr/local/bin"):
            if os.path.exists(f"{d}/{name}"):
                return f"{d}/{name}"
        raise RenderError(f"{name} not found. Install with: brew install ffmpeg")
    return p


def available_encoders() -> list[str]:
    out = subprocess.run([find_tool("ffmpeg"), "-hide_banner", "-encoders"],
                         capture_output=True, text=True).stdout
    encs = [e for e in ("libx264", "h264_videotoolbox") if e in out]
    if not encs:
        raise RenderError("FFmpeg has no H.264 encoder (libx264/h264_videotoolbox).")
    return encs


# ----------------------------------------------------------------- timing
def plan_frames(n: int, duration: float, fps: int, transition: float) -> tuple[list[int], int, int]:
    """Return (clip_frame_counts, transition_frames, total_frames).

    sum(clips) - (n-1)*tf == total, exactly, so output length is frame-accurate.
    """
    if n < 1:
        raise RenderError("No images to render.")
    total = round(duration * fps)
    if n == 1:
        return [total], 0, total
    tf = round(transition * fps)
    # each clip must be longer than two transitions (in + out) to be meaningful
    max_tf = max(0, (total // n) // 2 - 1) if total // n > 4 else 0
    tf = min(tf, max_tf)
    clip_sum = total + (n - 1) * tf
    base, extra = divmod(clip_sum, n)
    clips = [base + (1 if i < extra else 0) for i in range(n)]
    if min(clips) < 2:
        raise RenderError(
            f"Too many images ({n}) for a {duration:g}s video at {fps} FPS. "
            "Increase duration or use fewer images."
        )
    return clips, tf, total


def effect_for(index: int, choice: str) -> str:
    return AUTO_ORDER[index % len(AUTO_ORDER)] if choice == "auto" else choice


def zoompan_expr(effect: str, frames: int) -> str:
    """zoompan z/x/y expressions driven by output frame number `on`."""
    last = max(frames - 1, 1)
    p = f"(on/{last})"
    if effect == "zoom_in":
        z = f"1+{ZOOM_MAX - 1:.4f}*{p}"
        x, y = "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"
    elif effect == "zoom_out":
        z = f"{ZOOM_MAX:.4f}-{ZOOM_MAX - 1:.4f}*{p}"
        x, y = "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"
    elif effect == "pan_h":
        z = f"{PAN_ZOOM}"
        x, y = f"(iw-iw/zoom)*{p}", "ih/2-(ih/zoom/2)"
    elif effect == "pan_v":
        z = f"{PAN_ZOOM}"
        x, y = "iw/2-(iw/zoom/2)", f"(ih-ih/zoom)*(1-{p})"
    elif effect == "diag_in":
        z = f"1.02+{PAN_ZOOM - 1.02:.4f}*{p}"
        x, y = f"(iw-iw/zoom)*{p}", f"(ih-ih/zoom)*{p}"
    elif effect == "ease_in":
        e = f"({p}*{p}*(3-2*{p}))"  # smoothstep
        z = f"1+{ZOOM_MAX - 1:.4f}*{e}"
        x, y = "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"
    elif effect == "sway":
        # ~0.35 Hz float; amplitude stays inside the 1.08x crop headroom
        z = "1.08"
        x = "iw/2-(iw/zoom/2)+sin(on*6.2832*0.35/30)*iw*0.014"
        y = "ih/2-(ih/zoom/2)+sin(on*6.2832*0.27/30+1)*ih*0.010"
    elif effect == "reveal":
        e = f"({p}*{p}*(3-2*{p}))"
        z = f"1.20-0.20*{e}"
        x, y = "iw/2-(iw/zoom/2)", f"(ih-ih/zoom)*0.2"
    else:
        raise RenderError(f"Unknown effect: {effect}")
    return f"z='{z}':x='{x}':y='{y}'"


# Warm, slightly contrasty grade + soft vignette + fine animated grain.
GRADE = ("eq=contrast=1.05:saturation=1.10:gamma=0.97,"
         "colorbalance=rs=0.03:gs=0.01:bs=-0.04:rm=0.02:bm=-0.02,"
         "vignette=angle=PI/5,noise=alls=5:allf=t,")


def transition_for(i: int, style: str) -> str:
    return MIX_ORDER[(i - 1) % len(MIX_ORDER)] if style == "mix" else style


def build_filter(clips: list[int], tf: int, s: Settings) -> tuple[str, str]:
    parts = []
    for i, f in enumerate(clips):
        eff = effect_for(i, s.effect)
        parts.append(
            f"[{i}:v]zoompan={zoompan_expr(eff, f)}:d={f}:s={s.width}x{s.height}:fps={s.fps},"
            f"{GRADE if s.grade else ''}setsar=1,format=yuv420p[v{i}]"
        )
    if len(clips) == 1:
        return ";".join(parts), "[v0]"
    acc = clips[0]
    prev = "[v0]"
    for i in range(1, len(clips)):
        offset = (acc - tf) / s.fps
        label = f"[x{i}]"
        parts.append(
            f"{prev}[v{i}]xfade=transition={transition_for(i, s.transition_style)}:duration={tf / s.fps:.6f}:offset={offset:.6f}{label}"
        )
        prev = label
        acc += clips[i] - tf
    return ";".join(parts), prev


# ----------------------------------------------------------------- render
def render_folder(
    images: list[Path],
    out_path: Path,
    s: Settings,
    progress: Callable[[float, str], None] | None = None,
) -> Result:
    """Render `images` into `out_path`. progress(fraction 0..1, message)."""
    cb = progress or (lambda f, m: None)
    if s.width % 2 or s.height % 2:
        raise RenderError("Width and height must be even numbers.")
    ffmpeg = find_tool("ffmpeg")
    clips, tf, total = plan_frames(len(images), s.duration, s.fps, s.transition)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    part = out_path.with_name(out_path.stem + ".part.mp4")

    with tempfile.TemporaryDirectory(prefix="reel_") as tmp:
        tmpd = Path(tmp)
        prepared = []
        for i, img in enumerate(images):
            cb(0.0, f"Preparing image {i + 1}/{len(images)}: {img.name}")
            dst = tmpd / f"{i:04d}.png"
            try:
                prepare_image(img, dst, s.width, s.height, s.blur_background)
            except Exception as e:  # corrupt/unreadable image
                raise RenderError(f"Cannot read image '{img.name}': {e}") from e
            prepared.append(dst)

        graph, last = build_filter(clips, tf, s)
        script = tmpd / "graph.txt"
        script.write_text(graph)

        cmd = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-nostdin"]
        for p in prepared:
            cmd += ["-i", str(p)]
        cmd += ["-filter_complex_script", str(script), "-map", last,
                "-frames:v", str(total), "-r", str(s.fps), "-an"]
        if s.encoder == "h264_videotoolbox":
            cmd += ["-c:v", "h264_videotoolbox", "-b:v", "12M", "-maxrate", "16M",
                    "-profile:v", "high", "-allow_sw", "1"]
        else:
            cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "17",
                    "-profile:v", "high", "-level", "4.2"]
        cmd += ["-pix_fmt", "yuv420p", "-movflags", "+faststart",
                "-progress", "pipe:1", "-nostats", str(part)]

        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        err_chunks: list[str] = []
        t = threading.Thread(target=lambda: err_chunks.append(proc.stderr.read()), daemon=True)
        t.start()
        for line in proc.stdout:
            m = re.match(r"frame=(\d+)", line.strip())
            if m:
                done = min(int(m.group(1)), total)
                cb(done / total, f"Rendering frame {done}/{total}")
        proc.wait()
        t.join(timeout=5)
        if proc.returncode != 0:
            part.unlink(missing_ok=True)
            raise RenderError("FFmpeg failed:\n" + "".join(err_chunks)[-1500:])

    try:
        checks = validate_video(part, s, total)
    except RenderError:
        part.unlink(missing_ok=True)
        raise
    os.replace(part, out_path)
    cb(1.0, "Done")
    return Result(out_path, checks)


# ----------------------------------------------------------------- validation
def probe(path: Path) -> dict:
    out = subprocess.run(
        [find_tool("ffprobe"), "-v", "error", "-count_frames", "-show_streams", "-show_format",
         "-of", "json", str(path)],
        capture_output=True, text=True,
    )
    if out.returncode != 0:
        raise RenderError(f"ffprobe failed: {out.stderr.strip()}")
    return json.loads(out.stdout)


def validate_video(path: Path, s: Settings, expected_frames: int) -> dict:
    info = probe(path)
    streams = info["streams"]
    vids = [x for x in streams if x["codec_type"] == "video"]
    if not vids:
        raise RenderError("Output has no video stream.")
    v = vids[0]
    num, den = (int(n) for n in v["avg_frame_rate"].split("/"))
    fps = num / den if den else 0
    duration = float(info["format"]["duration"])
    frames = int(v.get("nb_read_frames", 0))
    problems = []
    if (v["width"], v["height"]) != (s.width, s.height):
        problems.append(f"resolution {v['width']}x{v['height']} != {s.width}x{s.height}")
    if abs(fps - s.fps) > 0.01:
        problems.append(f"fps {fps:.3f} != {s.fps}")
    if v["codec_name"] != "h264":
        problems.append(f"codec {v['codec_name']} != h264")
    if v.get("pix_fmt") != "yuv420p":
        problems.append(f"pix_fmt {v.get('pix_fmt')} != yuv420p")
    if any(x["codec_type"] == "audio" for x in streams):
        problems.append("unexpected audio stream")
    if abs(duration - s.duration) > 1 / s.fps + 1e-3:
        problems.append(f"duration {duration:.3f}s != {s.duration:g}s (±1 frame)")
    if frames and frames != expected_frames:
        problems.append(f"frames {frames} != {expected_frames}")
    if problems:
        raise RenderError("Validation failed: " + "; ".join(problems))
    return {
        "resolution": f"{v['width']}x{v['height']}",
        "fps": round(fps, 3),
        "duration": round(duration, 3),
        "frames": frames,
        "codec": v["codec_name"],
        "pix_fmt": v["pix_fmt"],
        "audio": "none",
    }

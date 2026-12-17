"""Streamlit UI: folders of images -> cinematic 9:16 Reels."""
from __future__ import annotations

import shutil
import tempfile
from pathlib import Path

import streamlit as st

import image_utils as iu
import video_engine as ve

BASE = Path(__file__).resolve().parent
RESOLUTIONS = {
    "1080 × 1920 (Reels, default)": (1080, 1920),
    "720 × 1280": (720, 1280),
    "1440 × 2560": (1440, 2560),
}

st.set_page_config(page_title="Cinematic Reel Maker", page_icon="🎬", layout="wide")
st.title("🎬 Cinematic Reel Maker")
st.caption("Folders of images → one cinematic 9:16 MP4 per folder. 100% local.")


# ------------------------------------------------------------------ sidebar
with st.sidebar:
    st.header("Settings")
    duration = st.slider("Total duration (s)", 5, 90, 30)
    res_label = st.selectbox("Resolution", list(RESOLUTIONS))
    fps = st.selectbox("FPS", [24, 25, 30, 60], index=2)
    effect_labels = {"auto": "Auto (alternate all)", **ve.EFFECTS}
    effect = st.selectbox("Cinematic effect", list(effect_labels), format_func=effect_labels.get)
    transition = st.select_slider("Crossfade (s)", [0.25, 0.5, 0.75, 1.0, 1.5], value=0.5)
    t_labels = ve.TRANSITIONS
    t_style = st.selectbox("Transition style", list(t_labels), format_func=t_labels.get)
    grade = st.checkbox("Cinematic grade (warm tone, vignette, film grain)", value=False)
    blur_bg = st.checkbox("Blurred background instead of cropping", value=False)
    try:
        encoders = ve.available_encoders()
    except ve.RenderError as e:
        st.error(str(e))
        st.stop()
    encoder = st.selectbox(
        "Encoder", encoders,
        format_func=lambda e: "libx264 (best quality)" if e == "libx264" else "VideoToolbox (Apple GPU, faster)",
    )
    out_dir = Path(st.text_input("Output directory", str(BASE / "output"))).expanduser()

settings = ve.Settings(
    width=RESOLUTIONS[res_label][0], height=RESOLUTIONS[res_label][1], fps=fps,
    duration=float(duration), transition=transition, effect=effect,
    blur_background=blur_bg, encoder=encoder,
    transition_style=t_style, grade=grade,
)

# ------------------------------------------------------------------ input
mode = st.radio("Input source", ["Input directory", "Upload images"], horizontal=True)
folders: dict[str, list[Path]] = {}

if mode == "Input directory":
    in_dir = st.text_input("Input directory (subfolders = one video each)", str(BASE / "input"))
    try:
        folders = iu.discover_folders(Path(in_dir))
    except FileNotFoundError as e:
        st.warning(str(e))
else:
    ups = st.file_uploader("Upload images (one video)", type=["png", "jpg", "jpeg", "webp"],
                           accept_multiple_files=True)
    name = st.text_input("Video name", "uploaded")
    if ups:
        up_dir = Path(st.session_state.setdefault("upload_dir", tempfile.mkdtemp(prefix="reel_up_")))
        shutil.rmtree(up_dir, ignore_errors=True)
        up_dir.mkdir(parents=True)
        for i, f in enumerate(sorted(ups, key=lambda f: iu.natural_key(f.name))):
            (up_dir / f"{i:04d}_{Path(f.name).name}").write_bytes(f.getbuffer())
        folders = {name or "uploaded": iu.list_images(up_dir)}

if not folders:
    st.info("No image folders found yet. Put images in `input/<folder_name>/` and refresh.")
    st.stop()

# ------------------------------------------------------------------ preview + plan
selected = st.multiselect("Folders to render", list(folders), default=list(folders))
for fname in selected:
    imgs = folders[fname]
    try:
        clips, tf, total = ve.plan_frames(len(imgs), settings.duration, settings.fps, settings.transition)
        per = f"~{clips[0] / settings.fps:.2f}s per image, {tf / settings.fps:.2f}s crossfade"
    except ve.RenderError as e:
        per = f"⚠️ {e}"
    with st.expander(f"📁 {fname} — {len(imgs)} images — {per}", expanded=len(folders) <= 2):
        cols = st.columns(min(len(imgs), 6))
        for i, p in enumerate(imgs[:12]):
            cols[i % len(cols)].image(str(p), caption=p.name, use_container_width=True)
        if len(imgs) > 12:
            st.caption(f"+ {len(imgs) - 12} more")

# ------------------------------------------------------------------ render
if "results" not in st.session_state:
    st.session_state.results = {}

if st.button("🎬 Generate Video", type="primary", disabled=not selected):
    if not ve.RENDER_LOCK.acquire(blocking=False):
        st.error("A render is already running. Wait for it to finish.")
    else:
        try:
            st.session_state.results = {}
            overall = st.progress(0.0, text="Starting…")
            for idx, fname in enumerate(selected):
                status = st.empty()

                def cb(frac, msg, idx=idx, fname=fname):
                    overall.progress((idx + frac) / len(selected), text=f"[{fname}] {msg}")

                try:
                    res = ve.render_folder(folders[fname], out_dir / f"{fname}.mp4", settings, cb)
                    st.session_state.results[fname] = res
                except ve.RenderError as e:
                    status.error(f"❌ {fname}: {e}")
            overall.progress(1.0, text="Finished")
        finally:
            ve.RENDER_LOCK.release()

for fname, res in st.session_state.results.items():
    st.subheader(f"✅ {fname}")
    c1, c2 = st.columns([1, 2])
    with c1:
        if res.path.exists():
            st.video(str(res.path))
            st.download_button("⬇️ Download MP4", res.path.read_bytes(), file_name=res.path.name,
                               mime="video/mp4", key=f"dl_{fname}")
    with c2:
        st.json({**res.checks, "saved_to": str(res.path)})

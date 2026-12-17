# Cinematic Reel Maker (local)

Folders of images → one cinematic 9:16 Instagram Reel (MP4, H.264, yuv420p, no audio) per folder.
Fully offline. Built for divine / devotional image sets, works with any images.

## Install (macOS, Apple Silicon or Intel)
```bash
brew install ffmpeg python@3.11     # or any Python 3.11+
cd hanumanimagetovideo
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Run
```bash
source .venv/bin/activate
streamlit run app.py
```
Opens at http://localhost:8501

## Folder structure
```
input/
├── hanuman_1/   01.png 02.png 03.png ...
└── ram_darbar/  01.jpg 02.jpg ...
output/          <- hanuman_1.mp4, ram_darbar.mp4
```
Each subfolder with images = one video. Images are used in natural order (2 before 10).
PNG, JPG, JPEG, WEBP supported. You can also upload images in the UI.

## How it works
- Duration per image is automatic: `(total + (n-1)·transition) / n`, so crossfades overlap and total length is frame-exact (5 images/30s ≈ 6s each).
- Effects alternate: zoom in (1.00→1.10), horizontal pan, zoom out (1.10→1.00), vertical pan (bottom→top). Or pick one.
- Crossfade (default 0.5s) uses FFmpeg `xfade=fade`, no black frames.
- Crop mode centre-crops to 9:16 (never stretches); optional blurred-background mode keeps the full image.
- EXIF orientation is applied; transparent PNGs are flattened on black.
- Output is verified with ffprobe (resolution, fps, duration ±1 frame, codec, pix_fmt, no audio).
- One render at a time; output written to a `.part` file and renamed only after validation.

## Encoder
`libx264` (CRF 17) is default for best quality. `VideoToolbox` uses the Apple GPU for faster renders.

## Files
`app.py` UI · `video_engine.py` FFmpeg/timing/validation · `image_utils.py` discovery + image prep

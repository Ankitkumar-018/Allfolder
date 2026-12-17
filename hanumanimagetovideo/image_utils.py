"""Image discovery and preparation helpers (Pillow only)."""
from __future__ import annotations

import re
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

SUPPORTED_EXTS = {".png", ".jpg", ".jpeg", ".webp"}
# Prepared images are rendered at this multiple of the output size so that
# FFmpeg's zoompan has sub-pixel headroom (removes zoom jitter).
OVERSAMPLE = 2


def natural_key(name: str):
    """Sort key: 'img2' < 'img10'."""
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", name)]


def list_images(folder: Path) -> list[Path]:
    """Images directly inside `folder`, natural filename order."""
    files = [
        p for p in folder.iterdir()
        if p.is_file() and p.suffix.lower() in SUPPORTED_EXTS and not p.name.startswith(".")
    ]
    return sorted(files, key=lambda p: natural_key(p.name))


def discover_folders(root: Path) -> dict[str, list[Path]]:
    """Find every folder under `root` (including root) that directly contains images.

    Returns {folder_name: [image paths]} in natural folder order.
    """
    root = Path(root).expanduser()
    if not root.is_dir():
        raise FileNotFoundError(f"Input directory not found: {root}")
    found: dict[str, list[Path]] = {}
    candidates = [root] + sorted(
        (p for p in root.rglob("*") if p.is_dir() and not p.name.startswith(".")),
        key=lambda p: natural_key(str(p.relative_to(root))),
    )
    for folder in candidates:
        imgs = list_images(folder)
        if imgs:
            name = folder.name if folder != root else root.name
            if name in found:  # same name in different parents
                name = str(folder.relative_to(root)).replace("/", "_")
            found[name] = imgs
    return found


def load_oriented(path: Path) -> Image.Image:
    """Open an image, apply EXIF orientation, flatten alpha onto black, return RGB."""
    with Image.open(path) as im:
        im.load()
        im = ImageOps.exif_transpose(im)
        if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
            im = im.convert("RGBA")
            bg = Image.new("RGB", im.size, (0, 0, 0))
            bg.paste(im, mask=im.getchannel("A"))
            return bg
        return im.convert("RGB")


def prepare_image(src: Path, dst: Path, width: int, height: int, blur_background: bool = False) -> None:
    """Write a 9:16 (or any WxH) canvas at OVERSAMPLE x resolution to `dst` (PNG).

    - crop mode: scale to cover, center-crop. Never stretches.
    - blur mode: whole image fitted inside, over a blurred, dimmed copy of itself.
    """
    W, H = width * OVERSAMPLE, height * OVERSAMPLE
    im = load_oriented(src)
    if blur_background:
        bg = ImageOps.fit(im, (W, H), Image.Resampling.LANCZOS, centering=(0.5, 0.5))
        bg = bg.resize((W // 8, H // 8), Image.Resampling.BILINEAR)
        bg = bg.filter(ImageFilter.GaussianBlur(6)).resize((W, H), Image.Resampling.BICUBIC)
        bg = Image.eval(bg, lambda v: int(v * 0.6))
        fg = ImageOps.contain(im, (W, H), Image.Resampling.LANCZOS)
        bg.paste(fg, ((W - fg.width) // 2, (H - fg.height) // 2))
        out = bg
    else:
        out = ImageOps.fit(im, (W, H), Image.Resampling.LANCZOS, centering=(0.5, 0.5))
    out.save(dst, format="PNG", compress_level=1)

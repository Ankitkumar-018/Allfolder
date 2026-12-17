#!/usr/bin/env python3
"""
Split front/back certificate PDFs (and PNG/JPG certificate images) in a folder
into one merged landscape PDF: page 1 = student 1 front, page 2 = student 1
back, page 3 = student 2 front, ... and so on, sorted by filename.

Usage:
    .venv/bin/python3 split_certificates.py "Set 3PDF"
    .venv/bin/python3 split_certificates.py "/full/path/to/Set 3PDF"

Output:
    A new sibling folder named "<input folder name> - Split" containing
    "All_Students_Front_Back.pdf".

Each input file must be a single-page certificate with the front card in the
top half and the back card in the bottom half (the standard Daksh Gurukul /
IIT Guwahati certificate template). Both .pdf and image (.png/.jpg/.jpeg)
files are supported.
"""

import sys
import glob
import os
import fitz  # PyMuPDF
from PIL import Image, ImageFilter

# Fractions of page height measured from the reference certificate template.
# box1 = front card, box2 = back card (both same height, same margins).
BOX1_TOP_FRAC = 0.01752
BOX1_BOTTOM_FRAC = 0.40618
BOX2_TOP_FRAC = 0.44212

OUT_H_FRAC = (BOX1_BOTTOM_FRAC + BOX2_TOP_FRAC) / 2
BACK_TOP_FRAC = BOX2_TOP_FRAC - BOX1_TOP_FRAC

IMAGE_EXTS = (".png", ".jpg", ".jpeg")

LOW_DPI_THRESHOLD = 200  # below this, upscale + sharpen for print quality
UPSCALE = 2


def process_pdf(out_doc, path, tmp_dir):
    src = fitz.open(path)
    page = src[0]
    W, H = page.rect.width, page.rect.height
    out_h = OUT_H_FRAC * H
    back_top = BACK_TOP_FRAC * H

    front_clip = fitz.Rect(0, 0, W, out_h)
    back_clip = fitz.Rect(0, back_top, W, back_top + out_h)

    # Detect source image resolution to decide whether a plain lossless crop
    # is enough, or whether we need to upscale + sharpen for print quality
    # (older/low-res certificate exports are ~140dpi and print blurry as-is).
    dpi = None
    imgs = page.get_images(full=True)
    if len(imgs) == 1:
        pix = fitz.Pixmap(src, imgs[0][0])
        dpi = pix.width / (W / 72)

    if dpi is not None and dpi < LOW_DPI_THRESHOLD:
        native = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        x_scale = pix.width / W
        y_scale = pix.height / H

        base = os.path.splitext(os.path.basename(path))[0]
        for name, clip in (("front", front_clip), ("back", back_clip)):
            px0, py0 = round(clip.x0 * x_scale), round(clip.y0 * y_scale)
            px1, py1 = round(clip.x1 * x_scale), round(clip.y1 * y_scale)
            crop = native.crop((px0, py0, px1, py1))
            new_size = (crop.width * UPSCALE, crop.height * UPSCALE)
            crop_hi = crop.resize(new_size, Image.LANCZOS)
            crop_hi = crop_hi.filter(ImageFilter.UnsharpMask(radius=1.5, percent=130, threshold=2))
            out_jpg = os.path.join(tmp_dir, f"{base}_{name}.jpg")
            crop_hi.save(out_jpg, "JPEG", quality=92)
            p = out_doc.new_page(width=W, height=out_h)
            p.insert_image(fitz.Rect(0, 0, W, out_h), filename=out_jpg)
        src.close()
        return

    p1 = out_doc.new_page(width=W, height=out_h)
    p1.show_pdf_page(fitz.Rect(0, 0, W, out_h), src, 0, clip=front_clip)

    p2 = out_doc.new_page(width=W, height=out_h)
    p2.show_pdf_page(fitz.Rect(0, 0, W, out_h), src, 0, clip=back_clip)

    src.close()


def process_image(out_doc, path, tmp_dir):
    img = Image.open(path).convert("RGB")
    W, H = img.size

    # Treat pixel size as points 1:1 (matches the 300dpi-at-970.56x1500pt
    # template used for these certificates).
    PAGE_W, PAGE_H = 970.56, 1500.0
    out_h = OUT_H_FRAC * PAGE_H
    back_top = BACK_TOP_FRAC * PAGE_H

    def crop_frac(y0f, y1f):
        return img.crop((0, round(y0f * H), W, round(y1f * H)))

    front_crop = crop_frac(0, OUT_H_FRAC)
    back_crop = crop_frac(BACK_TOP_FRAC, BACK_TOP_FRAC + OUT_H_FRAC)

    base = os.path.splitext(os.path.basename(path))[0]
    front_path = os.path.join(tmp_dir, f"{base}_front.jpg")
    back_path = os.path.join(tmp_dir, f"{base}_back.jpg")
    front_crop.save(front_path, "JPEG", quality=95)
    back_crop.save(back_path, "JPEG", quality=95)

    p1 = out_doc.new_page(width=PAGE_W, height=out_h)
    p1.insert_image(fitz.Rect(0, 0, PAGE_W, out_h), filename=front_path)
    p2 = out_doc.new_page(width=PAGE_W, height=out_h)
    p2.insert_image(fitz.Rect(0, 0, PAGE_W, out_h), filename=back_path)


def main():
    if len(sys.argv) != 2:
        print("Usage: python3 split_certificates.py <folder>")
        sys.exit(1)

    src_dir = sys.argv[1]
    if not os.path.isabs(src_dir):
        src_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), src_dir)
    src_dir = src_dir.rstrip("/")

    if not os.path.isdir(src_dir):
        print(f"Folder not found: {src_dir}")
        sys.exit(1)

    batch = os.path.basename(src_dir)
    out_dir = os.path.join(os.path.dirname(src_dir), "Output", batch)
    os.makedirs(out_dir, exist_ok=True)
    out_pdf = os.path.join(out_dir, f"{batch}.pdf")
    import tempfile
    tmp_dir = tempfile.mkdtemp()

    files = sorted(
        f for f in glob.glob(os.path.join(src_dir, "*"))
        if f.lower().endswith(".pdf") or f.lower().endswith(IMAGE_EXTS)
    )

    if not files:
        print(f"No PDF/image files found in: {src_dir}")
        sys.exit(1)

    out_doc = fitz.open()
    skipped = []

    for f in files:
        try:
            if f.lower().endswith(".pdf"):
                process_pdf(out_doc, f, tmp_dir)
            else:
                process_image(out_doc, f, tmp_dir)
        except Exception as e:
            skipped.append((f, str(e)))

    out_doc.save(out_pdf, garbage=4, deflate=True)
    out_doc.close()
    import shutil
    shutil.rmtree(tmp_dir, ignore_errors=True)

    ok = len(files) - len(skipped)
    print(f"Processed: {ok}/{len(files)} students")
    print(f"Total pages in output: {ok * 2}")
    print(f"Saved to: {out_pdf}")
    if skipped:
        print("Skipped files:")
        for f, e in skipped:
            print(f" - {f}: {e}")


if __name__ == "__main__":
    main()

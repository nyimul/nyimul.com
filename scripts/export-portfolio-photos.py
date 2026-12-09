"""
Export the photography portfolio photos: web size, converted to sRGB, all metadata removed.

Run from the repo root (needs Python 3 with pillow, numpy and rawpy; a throwaway venv is fine):

  python -m venv .photos-venv && .photos-venv/Scripts/pip install pillow numpy rawpy
  .photos-venv/Scripts/python -I scripts/export-portfolio-photos.py --src "C:/Users/nhoqu/Desktop/Favorite and edited pictures/Photography portfolio" --out "app/(portfolio)/photography/_photos"

Originals are never modified and never belong in git. Output names are by subject (see PLAN), and
app/(portfolio)/photography/_photos/index.ts says where each one goes on the page, with its caption.

- 2000px on the long edge, JPEG 85. The lightbox shows a photo as big as the screen, and next/image
  only ever scales down, so this is the largest size anyone can download: sharp on a screen, too
  small to print well. The full-size originals stay with you, which is also your proof they're yours.
- A small "© nyimul.com" in the bottom-right corner (see watermark). --no-mark leaves it off.
- Converted to sRGB. The Camera Raw exports are tagged Display P3 or Adobe RGB; anything that drops
  the tag would show those washed out, so the colours are converted once here and tagged sRGB.
- No EXIF, XMP or GPS: the camera's serial number and the Camera Raw history do not ride along.
  Every output is checked and the script prints OK or what is wrong.
- "unedited iceland.NEF" is developed here from the RAW (see develop_iceland): that edit is part of
  this script, so it can be re-run or tweaked.
"""
import argparse, io, os
import numpy as np
import rawpy
from PIL import Image, ImageCms, ImageDraw, ImageFilter, ImageFont, ImageOps

LONG = 2000
MARK = "© nyimul.com"
MARK_FONT = "C:/Windows/Fonts/georgiai.ttf"  # Georgia Italic, close to the site's italic serif
SRGB = ImageCms.createProfile("sRGB")
SRGB_BYTES = ImageCms.ImageCmsProfile(SRGB).tobytes()

# output name (without .jpg) -> source file in --src. Where a photo came in two crops, the one used
# is named here; the other is left out on purpose.
PLAN = {
    # landscapes
    "popocatepetl": "volcan popocatepetl.jpg",               # (2) is the taller crop
    "orchard-farm": "orchard farm in north georgia.JPG",
    "mount-rainier": "mount rainier.JPG",
    "park-mexico-city": "park in mexico city.jpg",           # "park in mexico city 2" is the taller crop
    "iceland": "unedited iceland.NEF",                       # developed from the RAW, see develop_iceland
    "xochimilco": "xochimilico2.jpg",                        # the 4:5 crop, darker sky; xochimilico.jpg is the wide one
    "melbourne-sunrise": "beach in melbourne 16x9.jpg",
    "botanical-canopy": "botanical garden atl (2).jpg",
    "botanical-azalea": "botanical garden atl.jpg",
    # architecture
    "biblioteca-vasconcelos": "biblioteca vasconcelos.jpg",  # "diff" is the taller crop
    "casa-barragan": "casa de luis barragan.jpg",            # (2) is the taller crop
    "church": "church in mexico.jpg",                        # (2) is the shorter crop
    "biblioteca-whale": "more biblioteca vasconcelos.jpg",   # (2) adds the busy floor below
    "high-museum-stairs": "high museum staircase.jpg",
    "mexico-city-street": "mexico city 3.jpg",               # the taller crop, with the streetlight
    "barragan-sphere": "ball casa de luis barragan (3).jpg", # (4) is the same frame, wider, with a bowl at the edge
    "old-post-office": "dc or philly idk.jpg",
    # portraits
    "portrait-diner": "portraits of my friend in virginia highland atl/DSC_7276_full.jpg",
    "portrait-mirrors": "portraits of my friend in virginia highland atl/DSC_7361.jpg",
    "high-museum-us": "high museum with my woman.jpg",
    "apple-picking": "DSC_8493.JPG",
    # phase 2 (Dec 2026)
    "fall-trees": "phase 2/fall trees.jpg",
    "fall-lights-midtown": "phase 2/fall trees midtown.jpg",
    "high-museum-gallery": "phase 2/high museum.jpg",
    "frog-friend": "phase 2/frog friend.jpg",
    "portrait-getty": "phase 2/portrait at The Getty in california.JPG",
    "portrait-zinnias": "phase 2/portrait in flowers.jpg",
    "portrait-ginkgo": "phase 2/portrait outside high museum.jpg",
    "portrait-clouds": "phase 2/portrait with clouds.jpg",
    "snow-angel": "phase 2/snow angel.jpg",
}


def develop_iceland(path):
    """The Iceland edit: lift the dark plain, hold the sky, warm it slightly, crop to 16:9 so the
    horizon sits about two thirds down instead of in the middle."""
    with rawpy.imread(path) as raw:
        rgb = raw.postprocess(
            use_camera_wb=True, no_auto_bright=True, output_bps=16, gamma=(1, 1),
            output_color=rawpy.ColorSpace.sRGB, demosaic_algorithm=rawpy.DemosaicAlgorithm.AHD,
            fbdd_noise_reduction=rawpy.FBDDNoiseReductionMode.Light,
        )
    lin = rgb.astype(np.float32) / 65535.0
    lin *= 2.0 ** 0.5                     # exposure +0.5 EV
    lin[..., 0] *= 1.02                   # a touch warmer
    lin[..., 2] *= 0.98

    # Shadows up, highlights down, decided by a heavily blurred brightness map (like a
    # shadows/highlights slider), so the sky keeps its colour while the ground opens up.
    Y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    ylog = np.log2(np.maximum(Y, 1e-5))
    small = Image.fromarray(((np.clip(ylog, -12, 2) + 12) / 14 * 255).astype(np.uint8))
    base = np.asarray(small.filter(ImageFilter.GaussianBlur(max(8, small.width // 60))), np.float32) / 255 * 14 - 12
    shadow_w = np.clip((-3.0 - base) / 4.0, 0, 1) ** 0.8
    high_w = np.clip((base + 2.2) / 2.0, 0, 1)
    lin *= (2.0 ** (1.2 * shadow_w - 0.35 * high_w))[..., None]

    lin = lin / (1 + lin * 0.18) * 1.18   # soft shoulder: the bright sky never clips
    srgb = np.where(lin <= 0.0031308, 12.92 * lin, 1.055 * np.power(np.maximum(lin, 0), 1 / 2.4) - 0.055)
    srgb = np.clip(srgb, 0, 1)
    srgb = np.clip(srgb - 0.16 * np.sin(2 * np.pi * srgb) * 0.5 / np.pi, 0, 1)  # gentle S-curve
    m = srgb.mean(axis=2, keepdims=True)                                        # vibrance
    sat = srgb.max(axis=2, keepdims=True) - srgb.min(axis=2, keepdims=True)
    srgb = np.clip(m + (srgb - m) * (1 + 0.35 * (1 - sat)), 0, 1)
    srgb = np.clip((srgb - 0.018) / (1 - 0.018), 0, 1)                         # true black

    im = Image.fromarray((srgb * 255 + 0.5).astype(np.uint8))
    # colour noise (ISO 1250, shadows lifted): soften only the colour channels, keep the detail
    y, cb, cr = im.convert("YCbCr").split()
    cb, cr = (c.filter(ImageFilter.GaussianBlur(2.5)) for c in (cb, cr))
    im = Image.merge("YCbCr", (y, cb, cr)).convert("RGB")
    im = im.filter(ImageFilter.UnsharpMask(radius=max(20, im.width // 120), percent=22, threshold=2))  # clarity
    w, _ = im.size
    return im.crop((0, 0, w, round(w * 9 / 16)))


def load(path):
    if path.lower().endswith(".nef"):
        return develop_iceland(path)
    im = Image.open(path)
    icc = im.info.get("icc_profile")
    if im.format == "JPEG" and max(im.size) > 2 * LONG:
        im.draft("RGB", (im.width // 2, im.height // 2))
    im = ImageOps.exif_transpose(im).convert("RGB")  # bake orientation in
    if icc:
        src_profile = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        im = ImageCms.profileToProfile(im, src_profile, SRGB, renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC)
    return im


def watermark(im):
    """A small "© nyimul.com" in the bottom-right corner: white and partly see-through, over a soft
    shadow so it reads on a bright corner as well as a dark one. Sized from the short edge, so it is
    the same size on wide and tall photos. Anyone can crop it off; it is there so a copy that gets
    passed around still says where it came from."""
    w, h = im.size
    size = max(12, round(min(w, h) * 0.02))
    font = ImageFont.truetype(MARK_FONT, size)
    pad = round(size * 1.3)
    at = (w - pad, h - pad)

    def layer(fill, blur=0):
        mask = Image.new("L", im.size, 0)
        ImageDraw.Draw(mask).text(at, MARK, font=font, fill=fill, anchor="rs")
        return mask.filter(ImageFilter.GaussianBlur(blur)) if blur else mask

    im = Image.composite(Image.new("RGB", im.size, (0, 0, 0)), im, layer(120, size * 0.15))
    return Image.composite(Image.new("RGB", im.size, (255, 255, 255)), im, layer(170))


def export_photo(src_path, out_path, mark=True):
    im = load(src_path)
    im.thumbnail((LONG, LONG), Image.LANCZOS)
    if mark:
        im = watermark(im)
    clean = Image.new("RGB", im.size)
    clean.paste(im)  # a fresh image: nothing from the original rides along (EXIF, XMP, comments)
    clean.save(out_path, "JPEG", quality=85, optimize=True, progressive=True, icc_profile=SRGB_BYTES)
    return clean.size


def verify(path):
    data = open(path, "rb").read()
    problems = []
    if b"Exif\x00\x00" in data:
        problems.append("EXIF present")
    if b"ns.adobe.com/xap" in data:
        problems.append("XMP present")
    if b"GPS" in data[:65536]:
        problems.append("GPS marker present")
    if b"NIKON" in data[:65536]:
        problems.append("camera maker present")
    if len(Image.open(path).getexif()):
        problems.append("getexif not empty")
    return problems


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--only", default="", help="comma-separated output names, to re-export just those")
    ap.add_argument("--no-mark", action="store_true", help="leave the corner watermark off")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    only = {s.strip() for s in args.only.split(",") if s.strip()}

    total = 0
    for name, src in PLAN.items():
        if only and name not in only:
            continue
        out = os.path.join(args.out, f"{name}.jpg")
        w, h = export_photo(os.path.join(args.src, src), out, mark=not args.no_mark)
        problems = verify(out)
        kb = os.path.getsize(out) // 1024
        total += kb
        print(f"{name:24} {w}x{h:<5} {kb:5} KB  {'OK' if not problems else '!! ' + ', '.join(problems)}  <- {src}")
    print(f"total {total / 1024:.1f} MB")


if __name__ == "__main__":
    main()

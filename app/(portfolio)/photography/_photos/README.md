# Photos for the photography page

Web-sized copies of the portfolio photos, registered in `index.ts` with their section, order and caption.
Nothing here is an original: those stay in "Favorite and edited pictures/Photography portfolio" on the Desktop.

## How the files are made

`scripts/export-portfolio-photos.py` (repo root) reads the originals and writes the files here:

- **2000px** on the long edge, JPEG 85. The viewer shows a photo as big as the screen; `next/image` then makes the smaller sizes and AVIF/WebP on demand. 2000px is the most anyone can download: sharp on screen, too small for a good print.
- **A small "© nyimul.com"** in the bottom-right corner (`watermark` in the script; `--no-mark` leaves it off).
- **Converted to sRGB.** The Camera Raw exports are tagged Display P3 or Adobe RGB.
- **All metadata removed:** no EXIF, XMP, GPS or camera serial. The script checks every file and prints `OK` or what is wrong.
- **Iceland is edited in the script** from `unedited iceland.NEF` (`develop_iceland`): shadows lifted, sky held, cropped to 16:9.
- Named by subject: `popocatepetl.jpg`, `portrait-diner.jpg` ...

```
python -m venv .photos-venv
.photos-venv/Scripts/pip install pillow numpy rawpy
.photos-venv/Scripts/python -I scripts/export-portfolio-photos.py --src "C:/Users/nhoqu/Desktop/Favorite and edited pictures/Photography portfolio" --out "app/(portfolio)/photography/_photos"
```

## Adding a photo

1. Put the edited file in the portfolio folder.
2. Add one line to `PLAN` in the script and re-run it (`--only name` exports just that one).
3. In `index.ts`, import the new file and add it to a section where it should sit in the order, with a title, a place (leave it out if unknown) and alt text.

## Protection, and its limits

Anything a browser can show can be saved, so none of this makes a photo impossible to take. It makes taking one less worth it, and keeps credit attached:

- 2000px and the corner mark (above).
- No right-click "Save image" or long-press save on the photos (`PhotoViewer.tsx`, `globals.css`). A screenshot still works.
- "All photos © Nyimul. All rights reserved." in the page footer.
- AI crawlers are asked to stay out: `app/robots.ts`, plus the `noai, noimageai` and `tdm-reservation` headers in `next.config.ts`. The big AI companies say they follow these; scrapers that ignore them are not stopped.

Why these live here and not in `public/`: see `app/(wedding)/_photos/README.md` (same reasons: no layout jump, blur-up placeholder, cached forever, resized per device).

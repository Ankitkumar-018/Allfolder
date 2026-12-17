# PDF Editor

A Sejda-style PDF editor that runs entirely in the browser. No server, no uploads.

```bash
npm install
npm run dev      # http://localhost:5190
npm test         # engine tests
npm run build    # static site in dist/
```

## Features

- Edit existing text in place: reuses the PDF's own embedded font, size and colour, and removes the old text from the file
- Paragraph editing with re-wrapping: long text moves to the next line, and flows back up when space is freed
- Clicking text that runs off the page wraps it back inside; Ctrl/Cmd+Enter finishes an edit
- Move, restyle or delete existing text; select words to bold, italicise, recolour or resize only those
- Find and replace
- Add text, images and signatures; links; form filling
- Whiteout, highlight, underline, strike out, freehand draw, rectangles, ellipses
- Rotate, reorder, insert and delete pages; undo/redo

## Limitations

- Paragraphs re-wrap within their own width. When one grows, plain text below moves down, but
  tables, boxes, images and links stay put (you are warned). Nothing moves up when it shrinks.
  Paragraph detection is a guess based on alignment and line spacing. Find and replace does not re-wrap.
- Embedded fonts usually hold only the characters already used. If you type a new one,
  the whole run is redrawn in a look-alike font and you are told.
- Rotated or vertical text cannot be edited. Scanned pages have no text to edit (no OCR).
- Complex scripts (Devanagari, Arabic, CJK) are not shaped by the fallback fonts.
- Whiteout covers content but does not remove it. Do not use it to hide secrets.

## Licence note

PDF handling uses [MuPDF.js](https://mupdf.com), which is **AGPL-3.0**. If you publish or
distribute this app, release its source under the AGPL or buy a commercial licence from Artifex.

## Layout

- `src/engine/` – PDF reading and writing (no DOM; tested in Node)
- `src/worker.js` – runs the engine off the main thread
- `src/viewer.js` – pages and on-page editing
- `src/main.js` – toolbar, dialogs, file handling

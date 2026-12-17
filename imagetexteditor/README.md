# Image Text Editor

Edit the text inside an image while keeping its font, size, color and background.

## Run

```bash
cd imagetexteditor
python3 -m http.server 8000
```

Open http://localhost:8000. Internet is needed for the text reader (Tesseract.js)
and Google Fonts. Your image is processed in the browser and is not uploaded.

## Use

1. Pick the languages in the image (English + Hindi by default), then open,
   drop or paste it.
2. Drag a box around the text you want, or press **Detect text** (nothing is
   detected on its own). Click a detected text box to edit the whole line, or drag across only the
   words you want (or double-click one word). Dragging on empty space selects
   text that was missed. Drag the "Move" handle above the selection (or use the
   arrow keys) to move it.
   **Select area** picks exactly the area you drag, ignoring detected boxes.
   **Add text** writes new text anywhere, with your own font, size and color.
   **Rubber** removes anything you paint over and rebuilds the background;
   "Undo rubber" takes it back.
   To bold only some words, select them in "New text" and press **B** (or ⌘B).
   **Make a copy** (or ⌘C then ⌘V) puts a second copy of the selected text on
   the image; "Restore original text" removes a copy.
   **Add image** puts another picture (logo, signature, photo) on top: drag to
   move, resize with the "Image size" slider, "Smaller"/"Bigger" or the orange corner, "Remove image" or Delete removes it.
   Using the rubber, crop or rotate merges it into the image.
   **Deselect** (or Esc) lets go of the selected text or image.
   The font list starts with **Baskerville Old Face Italic**. Without that font
   installed it uses a look-alike; upload the .ttf for the exact one.
3. Type the new text, or press "Erase text" to leave only the background. Adjust font, size, color or position if needed.
4. Download the PNG.

## Scan

**📄 Scan** opens a CamScanner-like section: crop and straighten a photographed
page by its 4 corners, rotate, and change colors (Magic color, B&W, Grayscale,
Warm, Cool, Sepia, sliders). Colors are saved into the downloaded PNG.

## How the look is kept

The editor cuts the real letters out of your image and writes the new text with
them. Unchanged words stay identical. If the image lacks any letter you need, all
changed words are drawn in the matched font, so that two looks are never mixed
(the side panel lists the missing letters).

## Longer text

Word and letter spacing follow the original. Text after the edited part on the
same line moves right (or left) to make or close space. Text keeps its
original size. If it is too long for its button or line, tick "Shrink long text".
Extra spaces you type are kept, and "Word space" widens or narrows every gap
between words. Press Enter in "New text" to start a second line.

## Limits

- Keep "Text currently in the image" exactly right (including capitals), or the
  letters get labelled wrongly.
- Hindi, Arabic and other joined scripts can only reuse whole words.
- The font is the closest match from a built-in list, not guaranteed to be the
  identical one. If you have the real font file, upload it.
- Background rebuilding works best on flat colors and gradients. Photos and
  textures behind text can look smudged.
- Text should be roughly horizontal (small tilts can be set with Rotation).

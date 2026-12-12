# Project images

## desk-preview.png

Captured locally with Chromium from [the editor in draft #117](https://github.com/thepianistdirector/patchwork-studio/blob/cf1cfac726bd4c1c5ed10760bbf66a7eab6a2cac/packages/desk/ui/editor.html) after choosing Barcode for the fictional exercise. The preview shows the three items that will leave the sheet. Distributed with the project under AGPL-3.0-only.

## Illustrations

The remaining images are illustrations made with an image model. They show no real people, products, logos or brands.

- **Tool:** Codex CLI built-in image generation (`codex exec`, model `gpt-6.2-astra`, reasoning effort high), run on 2026-12-08.
- **Shared style instructions** (sent with every prompt):

  - Style: flat, hand-cut paper and textile collage, like a stitched quilt. Visible stitch lines along the seams between shapes. Soft paper grain. Gentle, even studio light, no harsh shadows.
  - Palette: warm cream background (#F4EBDD), deep indigo (#2E3A6B), terracotta (#C8643B), sage green (#8FA98A), mustard (#D9A441), small accents of soft charcoal (#3A3A3A).
  - Shapes: rounded rectangles and squares like quilt patches. Mid-century, friendly, calm.
  - People, when present: simple stylized figures made of paper shapes, no facial features, varied skin tones, no recognizable real person.

  Hard rules for every image:
  - NO text, letters, numbers, words, labels, logos, icons of real brands or watermarks anywhere. Where a screen would show text, use plain blank bars and dots instead.
  - No real people, no real products, no real company or brand marks.
  - Opaque background (no transparency).

## cover.png

- Size: 1664×936 (16:9) PNG
- Alt text: Two organizers building an app on a laptop, drawn as a stitched paper quilt (cover).
- Prompt:

  > cover (wide 16:9, the largest landscape size available, at least 1600x900):
  >    A community hall table seen from a slight top-down angle. On it, an open laptop whose screen shows an app being assembled from quilt patches: a table made of small rectangles, a form made of blank bars, and a confirm button patch, joined by visible stitches. Around the laptop, loose fabric patches and a spool of thread, as if the app were being sewn together. Two paper-figure organizers lean in, one pointing at the screen. Plenty of calm cream space on the right third.

## builder.png

- Size: 1536×1024 PNG
- Alt text: A builder screen drawn as quilt patches: a table, a form and a confirm button stitched together.
- Prompt:

  > builder (landscape 3:2):
  >    An interface mock, front view, of a visual app builder drawn in the same collage style. Left: a narrow column of patch-shaped building blocks (a grid patch, a form patch, a list patch, a button patch, a lightning-bolt-free "signal" patch drawn as concentric arcs). Center: a canvas where those patches are stitched together into a small app: a table of blank rows, a signup form of blank fields, and a highlighted confirm button. Right: a narrow panel of blank settings bars. Clearly illustrative, not a real product screenshot.

## export.png

- Size: 1536×1024 PNG
- Alt text: The app packed into a fabric parcel and unpacked on a small home computer next to its data.
- Prompt:

  > export (landscape 3:2):
  >    A diagram-like illustration in three stitched stages from left to right: (a) a laptop showing the patchwork app, (b) the app folded into a small sealed fabric parcel tied with thread, (c) the parcel unpacked and running on a small home computer: a little single-board computer and an old laptop on a shelf next to a potted plant, with a small database shown as a stack of fabric discs beside them. Dotted stitch arrows connect the stages. The feeling: the app and its data live at home.

## volunteers.png

- Size: 1536×1024 PNG
- Alt text: Volunteers at a food bank; one signs up for a shift on a phone next to a wall board of shift slots.
- Prompt:

  > volunteers (landscape 3:2):
  >    A warm scene at a neighborhood food bank: shelves with plain unlabeled boxes and jars, paper-figure volunteers with aprons. One volunteer holds a phone showing a simple signup screen made of blank bars and a big round confirm patch; on a wall, a large quilt-like board of shift slots where some patches are filled in sage green and some are empty. No text anywhere.

## Tanduna copies

`docs/assets/tanduna/` holds JPEG copies of the same four images, each under 3 MiB, for the project page on Tanduna. `docs/assets/tanduna/images.json` lists each file with its alt text and marks the cover.

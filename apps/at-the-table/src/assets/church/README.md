# Homepage church artwork

The At the Table cover uses `glass-day.webp` and `glass-night.webp`. Both are original AI-generated stained-glass interpretations of the hilltop church panoramas below. The quiet sky at left holds the live headline and navigation. The church, road, and horizon stay in place when the theme changes. The sharing preview uses the same daylight artwork. Run `npm run generate:share-card` to refresh it.

## Earlier woodcuts

The original illustrated edition used the generated panoramas `assisi-day.webp` and `assisi-night.webp`. They are imaginary Italian hilltop scenes in the style of a limited-colour woodcut. The night print was generated from the day print to keep the building and horizon registered. Both are compressed locally as WebP. The heading and all controls are live HTML.

## Earlier parish illustrations

Created with the built-in imagegen tool from the user-provided church photograph. WebP exports preserve the generated transparency; the original PNGs remain in the local generated-images library.

- `day.webp`: daylight, unlit blue glass.
- `night.webp`: matching evening composition, illuminated amber windows.

The earlier homepage selects the image using the app's reading theme. Both assets are 1536 × 1024, so switching themes preserves layout.

## Prompt set

Day: Transform the supplied church photo into a tasteful editorial illustration with simplified shapes, subtle texture, sage foliage, muted terracotta brick, cream paths and taupe roofs. Preserve the broad low peaked roof, roof cross, projecting central facade with the circular cross window, side wings and framing trees. Use a compact 3:2 landscape vignette, soft daylight and unlit blue windows. Transparent exterior; no cars, HVAC units, extraneous buildings, text or watermarks.

Night: Edit the generated day illustration, preserving architecture, framing, trees, crosses, paths, dimensions and style. Change only lighting and colors for twilight, with darker roofs, brick and foliage. Illuminate the circular window, upper and vertical windows, and entry glass in warm amber, retaining pane details and a restrained glow. Preserve the transparent exterior; no additional objects or text.

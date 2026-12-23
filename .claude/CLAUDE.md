# CLAUDE.md

This file provides guidance to Claude Code when working in this repository.

# @tastic/wood

The wooden look TiltTastic was built with (stained wood, the table, the wood picker, the glass marble), moved here on 2026-12-23 so TableTastic (Mancala's repo) can share it. TiltTastic's `src/shared/wood` and `src/shared/marble` were the source.

## Commands

```bash
npm run lint
npm test
npm run typecheck
npm run build
npm run verify   # all four
```

`DRAWINGS=<folder> npx jest drawing` keeps the pictures the drawing test makes, to look at.

## Rules

- **No wood photos in this package, ever.** Texture licenses often allow use in an app but not passing the files on, and npm would pass them on. An app registers its own with `registerGrains`. The tests use the photos' measured levels only.
- **The root never imports Skia.** On the web, screens load before CanvasKit has. Anything drawn on a Canvas goes in `src/skia/`.
- **`src/skia/` never imports the grain registry's functions** (`src/wood/grains.ts`), only its types. In CommonJS the two entry points are built apart, so each would have a registry of its own. That's why `useWood` takes the grain, not its id.
- **Two drawings of one marble:** `SkiaMarble`, `StillMarbles` and `Marble` (SVG) all draw `marbleLook` in the same order. Change one, change all three. `drawing.test.tsx` compares the two Skia ones pixel by pixel.

## Still marbles

`StillMarbles` paints a sheet (`stillSheet.ts`: a column for each way a marble lies, a row for each color, the shadow last) and draws it with two `Atlas` calls. The sheet is painted in memory (`Skia.Surface.Make`), not on the graphics card, so any canvas can draw it. Sheets are cached, the last 8, and never disposed: a canvas may still be drawing one.

## Testing

`src/__mocks__/rn-skia.ts` isn't a stand-in: it runs the real Skia off screen on CanvasKit. The other mocks render React Native to the DOM.

## Release

Jay publishes 0.1.0 by hand (`npm publish`), since npm sets trusted publishing per package and so needs it to exist, then adds the GitHub repo (`jayrdeaton/React-Native-Wood`, workflow `publish.yml`) as its trusted publisher. 0.1.0 has no tag: the workflow would try to publish it again and fail. Every later version goes out by tag: `npm run release:minor` (or patch) pushes one and `publish.yml` publishes it.

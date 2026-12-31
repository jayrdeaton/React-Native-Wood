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
- **`@tastic/hud` and `@rific/dialogs` are read by their built types** (`paths` in `tsconfig.json`), since their source imports packages this one doesn't have. hud's root loads Skia, so import `@tastic/hud/chrome` only.
- **The dialogs, buttons, menus and dials** (`FramedPaper`, `TileButton`, `KnobButton`, `menuSurface`, `WoodenDial`, moved from TiltTastic 2026-12-27) share their colors and sizes in `src/wood/fittings.ts`. A menu's frame is 5 wide at most, or a seat's color page loses a swatch from each row. A dial is as far across as hud's own ring (`DIAL.plate`), so nothing beside it moves. `menusAndDials.test.ts` checks both.
- **Two drawings of one marble:** `SkiaMarble`, `StillMarbles` and `Marble` (SVG) all draw `marbleLook` in the same order. Change one, change all three. `drawing.test.tsx` compares the two Skia ones pixel by pixel.

## Still marbles

`StillMarbles` paints a sheet (`stillSheet.ts`: a column for each way a marble lies, a row for each color, the shadow last) and draws it with two `Atlas` calls. The sheet is painted in memory (`Skia.Surface.Make`), not on the graphics card, so any canvas can draw it. Sheets are cached, the last 8, and never disposed: a canvas may still be drawing one.

`MovingMarbles` draws marbles on their way somewhere from the same sheet, so one that sets off looks exactly as it did lying still (`drawing.test.tsx` checks). It reads its marbles once, when it's mounted. `colors` keeps both to one sheet as colors come and go.

## Testing

`src/__mocks__/rn-skia.ts` isn't a stand-in: it runs the real Skia off screen on CanvasKit. The other mocks render React Native to the DOM, and `rific-auto-paper.ts` and hud's mapping in `jest.config.cjs` use those packages' real colors and measurements. TiltTastic's `buttons.test.tsx` tries the buttons with the real Paper.

## Release

Tag-based, by npm trusted publishing: `npm run release:minor` (or patch) pushes a `v*` tag and `publish.yml` publishes it. Jay published 0.1.0 by hand on 2026-12-23, since npm needs a package to exist before it can trust a repo, then ran `npm trust github @tastic/wood --file publish.yml --repo jayrdeaton/React-Native-Wood --allow-publish`. 0.1.0 has no tag. 0.1.1 only bumps the version, to be the first from the workflow.

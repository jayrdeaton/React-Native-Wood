# @tastic/wood

Stained wood and glass marbles for React Native games: a wooden table behind the whole app, boards stained from a player's color, a wood picker for Settings, wooden dialogs, buttons, menus and dials, and a glass marble that really rolls. Built for TiltTastic and shared with Jay's other wooden games.

Two entry points, so a screen that doesn't draw with Skia never loads it:

- `@tastic/wood`: everything drawn with plain Views and SVG, the colors, and the math.
- `@tastic/wood/skia`: what goes inside a Skia `Canvas`.

## Installation

```bash
npm install @tastic/wood
```

Peers: `@reduxjs/toolkit`, `react-redux`, `@rific/auto-paper`, `@rific/dialogs`, `@rific/feedback-press`, `@tastic/hud` (0.52.0 or later), `react-native-paper`, `react-native-reanimated` and `react-native-svg`. `@shopify/react-native-skia` (2.6.0 or later) is optional, needed only for `@tastic/wood/skia`.

## The wood photos are yours

No photo comes with this package. An app brings its own photos of wood grain and registers them once, as it loads:

```ts
import { registerGrains } from '@tastic/wood'

import levels from './grains/levels.json'

registerGrains(
  [
    { id: 'weathered', label: 'Weathered', photo: require('./grains/weathered.jpg'), overlay: require('./grains/weathered-overlay.png'), ...levels.weathered },
    { id: 'clean', label: 'Clean', photo: require('./grains/clean.jpg'), overlay: require('./grains/clean-overlay.png'), ...levels.clean }
  ],
  'weathered'
)
```

Do it before anything draws or the store loads. Anything that needs a wood before then throws an error saying so. The first argument's order is the picker's; the second is the wood a new player starts on.

`make-grains` makes those files from full-size photos (a Mac only: it uses `sips`). The photos are `.png`, about three times as wide as tall, with the grain running left to right:

```bash
npx make-grains ~/wood-photos src/grains
```

For each it writes an upright gray `<name>.jpg`, a small see-through `<name>-overlay.png`, and its brightness in `levels.json`. Only a photo's light and dark is used: the color is always the stain, so any wood goes with any player.

## A wooden app

With [`@tastic/shell`](https://github.com/jayrdeaton/react-native-game-shell), in the pack's definition:

```ts
import { DIAL_FACE, FramedPaper, INK, KnobButton, MENU_SURFACE, paintTone, TableRoot, Tabletop, TileButton, WOOD_SURFACES, woodReducer, WoodSettings } from '@tastic/wood'

const pack = {
  Backdrop: Tabletop,
  foreground: INK,
  surfaces: WOOD_SURFACES,
  paletteTone: paintTone,
  DialogSurface: FramedPaper,
  buttons: { Button: TileButton, IconButton: KnobButton },
  menuSurface: MENU_SURFACE,
  dialFace: DIAL_FACE,
  Provider: TableRoot,
  SettingsSections: WoodSettings,
  reducers: { wood: woodReducer }
  // ...
}
```

- **`Tabletop`**: the table behind every screen, in the picked wood and stained from the theme's `primary` color.
- **`TableRoot`**: makes auto-paper's cards and dialogs solid enough to read over the table (`TABLE_BLUR_TINT`).
- **`WoodSettings`**: the picker, a sample of each wood in player 1's stain. It applies at once.
- **`woodReducer`**, **`woodActions`**, **`selectGrain`**, **`useGrain()`**: the picked wood. Mount the reducer as `wood`. `useGrain()` gives `[id, pick]`. A saved wood the app no longer has reads as the default.
- **`WOOD_SURFACES`**: cream cards in light mode, walnut in dark, for auto-paper's surfaces.
- **`FramedPaper`**: what every dialog is drawn on, plain paper in a wooden frame with a brass screw in each corner. A card lying on a game with nothing dimmed behind it adds `CARD_SHADOW`, a `boxShadow`.
- **`TileButton`**: Paper's `Button` as a wooden tile. `contained` is painted in the button's own color, `outlined` is bare wood (`BARE_TILE`), and text-only and disabled buttons stay Paper's.
- **`KnobButton`**: Paper's `IconButton` as a turned knob with a brass rim, at an icon size of 24 or more. Smaller ones, disabled ones and ones with a `mode` stay Paper's.
- **`MENU_SURFACE`**: popover menus on the same paper, in a thin frame with a line in the color of whoever's menu it is.
- **`DIAL_FACE`**: a loadout's dials as a knob in a wooden plate, with a groove for each option and the picked ones filled with paint.
- **`paintTone(color, dark)`**: the theme's accent as old paint instead of neon. A color a player can pick comes back as it is.
- **`WoodenFrame`** (`radius`, `width`, `paper`, `dark`, `line?`, `children?`): the frame round the dialogs and menus. It fills whatever it's in.
- **`GrainStrip`** (`grain`, `upright?`, `style?`): the grain alone, at one size whatever it's laid over, where `StainedWood`'s stretches to fit.
- **`StainedWood`** (`color`, `grain`, and any View prop): a piece of stained wood from plain Views.

## Marbles on plain screens

- **`Marble`** (`size`, `color`, `turn?`): the glass marble in SVG. Its shadow falls outside `size`. With `turn`, a shared value, it rolls.
- **`marbleIcon(pictures, marbles)`**: a game's icon for `@tastic/shell`, a picture for each theme with player 1's marbles laid on it. Each marble's `x`, `y` and `size` are shares of the icon.
- **`REST`**, **`rolled(turn, dx, dy, radius)`**: how a marble lies at rest, and after rolling that far without slipping.
- **`ribbonShapes`**, **`ribbonPath`**, **`marbleLook`**, **`stopOf`**: what the marbles are drawn from, for drawing one another way.
- **`rollVolume(speed, speedCap)`**, **`rollRate(speed, speedCap)`**: how loud and how fast to play a rolling sound, with the `ROLL_*` constants they use.

## On a Skia canvas

```tsx
import { grainOf, INK, stainFor, useGrain } from '@tastic/wood'
import { Grain, Hollow, SkiaMarble, StillMarbles, useWood } from '@tastic/wood/skia'

const [grain] = useGrain()
const wood = useWood(grainOf(grain), stainFor(playerColor, dark))

<Canvas style={{ width, height }}>
  <Rect x={0} y={0} width={width} height={height} color={stainFor(playerColor, dark)}>
    <Grain wood={wood} x={0} y={0} width={width} />
  </Rect>
  <Hollow x={80} y={80} r={36} />
  <StillMarbles marbles={marbles} radius={11} />
  <SkiaMarble marble={frame} color={playerColor} radius={11} />
</Canvas>
```

- **`SkiaMarble`** (`marble`, `color`, `radius`): one marble that moves. `marble` is a shared `MarbleFrame`: `x`, `y`, `turn` and `scale`.
- **`StillMarbles`** (`marbles`, `radius`, `scale?`, `colors?`): any number of marbles that aren't moving. Each color is painted once into one picture, then every marble is drawn from it in two calls, all the shadows under all the marbles. It looks the same as `SkiaMarble` at rest. Each marble is `{ x, y, color, turn? }`, where `turn` is any whole number and picks one of the `STILL_TURNS` it can lie in: give each marble its own and keep it. Pass the same array until something moves. In a canvas drawn inside a scaled `Group`, `scale` is points to one of its units, which keeps the marbles sharp. `colors`, every color the canvas will ever show, keeps it to one picture as colors come and go.
- **`MovingMarbles`** (`marbles`, `radius`, `scale?`, `colors?`): `StillMarbles` on their way somewhere, from the same picture. Each marble also has `to` (`{ x, y }`), `ms`, and `lift?`, how much bigger it gets halfway when it's carried (0.3, say); without `lift` it rolls to a stop. They set off together when it's mounted and stay where they end up, so give it a new `key` whenever any of them sets off again.
- **`useWood(grain, color, strength?)`** and **`Grain`** (`wood`, `x`, `y`, `width`): a stained grain, and what paints a shape with it. `strength` is how much grain shows.
- **`Hollow`** (`x`, `y`, `r`, `palette?`, `bevel?`): a dimple drilled in the wood. `bevel`, the width of its cut edge, is a tenth of `r` unless given.
- **`Rivet`** (`x`, `y`, `r`, `palette?`): a domed brass nail head.
- **`Shadow`** (`x`, `y`, `r`, `dark?`): a soft shadow under something round.
- **`Painted`** (`text`, `x`, `y`, `size`, `color`, `font`): a few letters painted on the wood. Load `font` at `PAINTED_FONT_SIZE`.
- **`across(r, x?, y?)`**: a gradient's `start` and `end`, from the lit side of something round to its dark side.

## Colors and math

- **`stainFor(color, dark)`**: a board's stain, a dark hint of the color's opposite, equally light for every player. **`tableFor(color, dark)`** is the table's.
- **`grainMatrix(grain, color, strength?)`**: the Skia color matrix that paints a grain in a color.
- **`tableBoards`**, **`tableCoat`**, **`GRAIN_ASPECT`**: what `Tabletop` is laid out and painted with.
- **`allGrains()`**, **`defaultGrain()`**, **`grainOf(id)`**: the registered woods.
- **`INK`**, **`INK_LOW`**, **`INK_CRITICAL`**: words straight on the table or a stained floor, and a clock running low, then nearly out.
- **`NATURAL_WOOD`**, **`HOLLOW`**, **`BRASS`**: colors that stay the same whoever plays.
- **`blend`**, **`toRgb`**, **`toOklab`**, **`fromOklab`**: color math on `#rgb` and `#rrggbb`.
- **`turnedBy`**, **`rotate`**, **`unrotate`**, **`between`**, **`unitRotation`**, **`UNTURNED`**, and the vector helpers **`dot`**, **`cross`**, **`scaled`**, **`sum`**, **`sizeOf`**, **`unit`** and **`RAD`**: turning things in three dimensions. All are worklets.

## License

MIT

#!/usr/bin/env node
// Makes an app's wood grains from full-size photos of wood, on a Mac (it reads pictures with
// sips). Each photo, its grain running left to right, becomes:
//   <name>.jpg          turned upright and gray, for a board's floor (Skia): the grain runs up the board
//   <name>-overlay.png  a small see-through copy, black where the grain is dark and white where it's light, for plain
//                       Views (How to Play, the wood picker): laid over any color it reads as that color's wood
// and levels.json gets each one's brightness, so every photo sits the same under a stain (stain.ts' grainMatrix).
//
//   npx make-grains <folder of .png photos> <folder in the app to write to>
import { mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'

import { readBmp, sips, writeBmp, writeGrayAlphaPng } from './pictures.mjs'

// The overlay's size, and how strongly its lightest and darkest parts show.
const OVERLAY = { width: 512, height: 256, strength: 0.5 }
// How dark a photo's dark side gets, in its own spread: past `from` it eases off, and it never reaches `to`.
const DARK = { from: 0.7, to: 1.3 }

const [source, out] = process.argv.slice(2)
if (!source || !out) {
  console.error('Usage: make-grains <folder of .png photos> <folder to write to>')
  process.exit(1)
}
const names = readdirSync(source)
  .filter((file) => file.endsWith('.png'))
  .map((file) => basename(file, '.png'))
  .sort()
if (names.length === 0) {
  console.error(`No .png photos in ${source}`)
  process.exit(1)
}
mkdirSync(out, { recursive: true })
const work = mkdtempSync(join(tmpdir(), 'grains-'))

// A BMP's brightness, 0 to 1.
function readBrightness(path) {
  const { width, height, rgb } = readBmp(path)
  const values = Float32Array.from({ length: width * height }, (_, i) => 0.2126 * rgb[i * 3] + 0.7152 * rgb[i * 3 + 1] + 0.0722 * rgb[i * 3 + 2])
  return { width, height, values }
}

const levels = {}
for (const name of names) {
  const photo = join(source, `${name}.png`)
  const small = join(work, `${name}.bmp`)
  // Shrunk without stretching (the photos are three times as wide as tall), then cut to the overlay's width.
  sips('-z', OVERLAY.height, OVERLAY.height * 3, '-s', 'format', 'bmp', photo, '--out', small)
  const { width, height, values } = readBrightness(small)
  const sorted = Float32Array.from(values).sort()
  const at = (share) => sorted[Math.round(share * (sorted.length - 1))]
  const [low, middle, high] = [at(0.02), at(0.5), at(0.98)]
  // How far the grain goes from its middle, the dark side counting a little less: dark streaks could pass for holes.
  const spread = Math.max(high - middle, (middle - low) * 0.8)
  // The photo itself, in gray, since only its light and dark is used. Knots and cracks are held short of black: on a
  // board, black is a hole.
  const upright = join(work, `${name}-upright.bmp`)
  sips('-r', 90, '-s', 'format', 'bmp', photo, '--out', upright)
  const full = readBrightness(upright)
  const rgb = new Float32Array(full.values.length * 3)
  full.values.forEach((value, i) => {
    const lean = (middle - value) / spread
    rgb.fill(lean > DARK.from ? middle - spread * (DARK.from + (DARK.to - DARK.from) * Math.tanh((lean - DARK.from) / (DARK.to - DARK.from))) : value, i * 3, i * 3 + 3)
  })
  writeBmp(upright, { ...full, rgb })
  sips('-s', 'format', 'jpeg', '-s', 'formatOptions', 82, upright, '--out', join(out, `${name}.jpg`))

  levels[name] = { middle: Number(middle.toFixed(4)), spread: Number(spread.toFixed(4)) }

  const pixels = Buffer.alloc(OVERLAY.width * height * 2)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < OVERLAY.width; x++) {
      const lean = Math.max(-1, Math.min(1, (values[y * width + x] - middle) / spread))
      const i = (y * OVERLAY.width + x) * 2
      pixels[i] = lean > 0 ? 255 : 0
      // White shows more than black does over a dark stain.
      pixels[i + 1] = Math.round(Math.abs(lean) * OVERLAY.strength * (lean > 0 ? 0.35 : 1) * 255)
    }
  }
  writeGrayAlphaPng(join(out, `${name}-overlay.png`), OVERLAY.width, height, pixels)
  console.log(name, levels[name], `${Math.round(statSync(join(out, `${name}.jpg`)).size / 1024)} KB`, `${Math.round(statSync(join(out, `${name}-overlay.png`)).size / 1024)} KB`)
}
writeFileSync(join(out, 'levels.json'), `${JSON.stringify(levels, null, 2)}\n`)
rmSync(work, { recursive: true })

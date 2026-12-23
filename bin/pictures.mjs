// Reading and writing pictures for the art scripts, on a Mac: sips turns, sizes and converts them, and these handle the
// pixels in between (Node has no picture library of its own).
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'

export const sips = (...args) => execFileSync('sips', args.map(String), { stdio: 'ignore' })

/** A 24 or 32-bit BMP's red, green and blue, 0 to 1, row by row from the top */
export function readBmp(path) {
  const file = readFileSync(path)
  const start = file.readUInt32LE(10)
  const width = file.readInt32LE(18)
  const tall = file.readInt32LE(22)
  const bytes = file.readUInt16LE(28) / 8
  const height = Math.abs(tall)
  const stride = Math.ceil((width * bytes) / 4) * 4
  const rgb = new Float32Array(width * height * 3)
  for (let y = 0; y < height; y++) {
    const row = start + (tall > 0 ? height - 1 - y : y) * stride
    for (let x = 0; x < width; x++) {
      for (let k = 0; k < 3; k++) rgb[(y * width + x) * 3 + k] = file[row + x * bytes + 2 - k] / 255
    }
  }
  return { width, height, rgb }
}

/** A 24-bit BMP, for sips to turn into something smaller */
export function writeBmp(path, { width, height, rgb }) {
  const stride = Math.ceil((width * 3) / 4) * 4
  const file = Buffer.alloc(54 + stride * height)
  file.write('BM')
  file.writeUInt32LE(file.length, 2)
  file.writeUInt32LE(54, 10)
  file.writeUInt32LE(40, 14)
  file.writeInt32LE(width, 18)
  file.writeInt32LE(height, 22)
  file.writeUInt16LE(1, 26)
  file.writeUInt16LE(24, 28)
  for (let y = 0; y < height; y++) {
    const row = 54 + (height - 1 - y) * stride
    for (let x = 0; x < width; x++) {
      for (let k = 0; k < 3; k++) file[row + x * 3 + 2 - k] = Math.round(Math.min(1, Math.max(0, rgb[(y * width + x) * 3 + k])) * 255)
    }
  }
  writeFileSync(path, file)
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const check = Buffer.alloc(4)
  check.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, check])
}

/** A see-through gray PNG: two bytes a pixel, gray then alpha */
export function writeGrayAlphaPng(path, width, height, pixels) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header.set([8, 4, 0, 0, 0], 8)
  const rows = Buffer.alloc(height * (width * 2 + 1))
  for (let y = 0; y < height; y++) pixels.copy(rows, y * (width * 2 + 1) + 1, y * width * 2, (y + 1) * width * 2)
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]))
}

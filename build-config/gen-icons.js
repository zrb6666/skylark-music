/* eslint-disable */
// 使用本地 Electron 渲染 SVG 徽标并生成多尺寸 PNG 与 icon.ico（无需额外图像库）
// 用法：electron build-config/gen-icons.js
const fs = require('fs')
const path = require('path')
const { app, BrowserWindow } = require('electron')

const OUT_DIR = path.resolve(__dirname, '../resources/icons')
const SIZES = [16, 32, 48, 64, 128, 256, 512]

const SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bg" cx="30%" cy="22%" r="92%">
      <stop offset="0%" stop-color="#ff7468"/>
      <stop offset="45%" stop-color="#e21f1f"/>
      <stop offset="100%" stop-color="#9c0606"/>
    </radialGradient>
    <linearGradient id="disc" x1="18%" y1="12%" x2="82%" y2="88%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#e8e8e8"/>
    </linearGradient>
    <linearGradient id="label" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f03a32"/>
      <stop offset="100%" stop-color="#ad0909"/>
    </linearGradient>
    <linearGradient id="gloss" x1="0%" y1="0%" x2="70%" y2="70%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity=".22"/>
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="14" y="14" width="484" height="484" rx="118" fill="url(#bg)"/>
  <rect x="14" y="14" width="484" height="484" rx="118" fill="url(#gloss)"/>
  <path d="M92 172C92 120 134 76 190 68" fill="none" stroke="rgba(255,255,255,.42)" stroke-width="16" stroke-linecap="round"/>
  <circle cx="256" cy="268" r="150" fill="rgba(82,0,0,.3)"/>
  <circle cx="256" cy="256" r="150" fill="url(#disc)"/>
  <circle cx="256" cy="256" r="122" fill="none" stroke="#c81616" stroke-opacity=".15" stroke-width="7"/>
  <circle cx="256" cy="256" r="97" fill="none" stroke="#c81616" stroke-opacity=".12" stroke-width="7"/>
  <circle cx="256" cy="256" r="74" fill="none" stroke="#c81616" stroke-opacity=".1" stroke-width="7"/>
  <circle cx="256" cy="256" r="58" fill="url(#label)"/>
  <circle cx="256" cy="256" r="20" fill="#fff"/>
</svg>`

const HTML = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
html,body{margin:0;padding:0;width:512px;height:512px;background:transparent;overflow:hidden}
svg{display:block}</style></head><body>${SVG}</body></html>`

function makeIco(entries) {
  // entries: [{ size, data: Buffer, isPng }]
  const count = entries.length
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(count, 4)
  const dir = Buffer.alloc(16 * count)
  let offset = 6 + 16 * count
  entries.forEach((e, i) => {
    const o = i * 16
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o)
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o + 1)
    dir.writeUInt8(0, o + 2)
    dir.writeUInt8(0, o + 3)
    dir.writeUInt16LE(1, o + 4)
    dir.writeUInt16LE(32, o + 6)
    dir.writeUInt32LE(e.data.length, o + 8)
    dir.writeUInt32LE(offset, o + 12)
    offset += e.data.length
  })
  return Buffer.concat([header, dir, ...entries.map(e => e.data)])
}

function makeDib(nativeImg, size) {
  const buf = nativeImg.toBitmap() // BGRA
  const header = Buffer.alloc(40)
  header.writeUInt32LE(40, 0)
  header.writeInt32LE(size, 4)
  header.writeInt32LE(size * 2, 8)
  header.writeUInt16LE(1, 12)
  header.writeUInt16LE(32, 14)
  header.writeUInt32LE(0, 16)
  header.writeUInt32LE(size * size * 4, 20)
  const xor = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    const srcRow = (size - 1 - y) * size * 4
    buf.copy(xor, y * size * 4, srcRow, srcRow + size * 4)
  }
  const maskRowBytes = Math.ceil(size / 32) * 4
  const andMask = Buffer.alloc(maskRowBytes * size, 0)
  for (let y = 0; y < size; y++) {
    const srcRow = (size - 1 - y) * size * 4
    for (let x = 0; x < size; x++) {
      if (buf[srcRow + x * 4 + 3] < 16) andMask[y * maskRowBytes + (x >> 3)] |= (0x80 >> (x & 7))
    }
  }
  return Buffer.concat([header, xor, andMask])
}

app.disableHardwareAcceleration()
app.whenReady().then(async() => {
  const win = new BrowserWindow({
    width: 512,
    height: 512,
    useContentSize: true,
    show: false,
    frame: false,
    transparent: true,
    webPreferences: { offscreen: true, zoomFactor: 1 },
  })
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(HTML))
  await new Promise(r => setTimeout(r, 600))
  let img = await win.webContents.capturePage()
  const size = img.getSize()
  console.log('captured', size.width, size.height)
  if (size.width !== 512 || size.height !== 512) img = img.resize({ width: 512, height: 512, quality: 'best' })

  const icoEntries = []
  for (const s of SIZES) {
    const resized = s === 512 ? img : img.resize({ width: s, height: s, quality: 'best' })
    const png = resized.toPNG()
    fs.writeFileSync(path.join(OUT_DIR, `${s}x${s}.png`), png)
    if (s === 512) fs.writeFileSync(path.join(OUT_DIR, 'icon.png'), png)
    console.log('png', `${s}x${s}`, png.length)
    if (s <= 256) {
      // 256 使用 PNG 压缩条目，其余使用 32 位 BMP 条目，兼容 NSIS / Windows
      icoEntries.push(s === 256
        ? { size: s, data: png, isPng: true }
        : { size: s, data: makeDib(resized, s), isPng: false })
    }
  }
  icoEntries.sort((a, b) => a.size - b.size)
  const ico = makeIco(icoEntries)
  fs.writeFileSync(path.join(OUT_DIR, 'icon.ico'), ico)
  console.log('ico', ico.length)
  app.quit()
}).catch(err => {
  console.error(err)
  app.exit(1)
})
